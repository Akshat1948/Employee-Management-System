import io
import pandas as pd
from typing import List, Optional
from sqlalchemy.orm import Session
from models import Asset
from schemas import ImportSummary

def clean_value(val):
    if pd.isna(val):
        return None
    val_str = str(val).strip()
    if val_str.endswith(".0"):
        try:
            # Convert float strings like '87998.0' to '87998'
            return str(int(float(val_str)))
        except ValueError:
            pass
    return val_str

def import_excel_data(db: Session, file_contents: bytes) -> ImportSummary:
    import openpyxl
    errors = []
    success_count = 0
    skipped_count = 0
    error_count = 0
    
    # Identify rows colored orange in the spreadsheet and skip them
    orange_rows = set()
    try:
        wb = openpyxl.load_workbook(io.BytesIO(file_contents), data_only=True)
        sheet = wb.active
        for row_idx in range(1, sheet.max_row + 1):
            cell = sheet.cell(row=row_idx, column=1)
            fill = cell.fill
            if fill and fill.fill_type == 'solid':
                color = fill.start_color.rgb
                if color != '00000000' and color != 'FFFFFFFF' and not str(color).startswith('Theme'):
                    orange_rows.add(row_idx - 2)
    except Exception as scan_err:
        print(f"Error scanning row colors: {scan_err}")
    
    try:
        df = pd.read_excel(io.BytesIO(file_contents))
    except Exception as e:
        return ImportSummary(
            total_records=0,
            success_count=0,
            error_count=1,
            skipped_count=0,
            errors=[f"Failed to parse Excel file: {str(e)}"]
        )
        
    total_records = len(df)
    
    # We clean header strings to normalize column mapping
    # E.g. 'Printer Make ' -> 'printer_make'
    # We verify that a column representing 'TAGGING NO.' is present
    tag_col_candidates = [c for c in df.columns if str(c).strip().upper().replace(".", "").replace(" ", "") == "TAGGINGNO"]
    if not tag_col_candidates:
        return ImportSummary(
            total_records=total_records,
            success_count=0,
            error_count=1,
            skipped_count=0,
            errors=["Missing 'TAGGING NO.' column in Excel file header."]
        )
        
    tagging_col = tag_col_candidates[0]

    # Pre-identify columns for resolving staff_no conflicts
    staff_col_candidates = [c for c in df.columns if str(c).strip().lower().replace(" ", "").replace(".", "").replace("_", "") in ("staffno", "staffnumber")]
    name_col_candidates = [c for c in df.columns if str(c).strip().lower().replace(" ", "").replace(".", "").replace("_", "") in ("name", "employeename")]
    dept_col_candidates = [c for c in df.columns if str(c).strip().lower().replace(" ", "").replace(".", "").replace("_", "") in ("deptt", "dept", "department")]

    assigned_staff_map = {}
    if staff_col_candidates and name_col_candidates:
        staff_col = staff_col_candidates[0]
        name_col = name_col_candidates[0]
        dept_col = dept_col_candidates[0] if dept_col_candidates else None
        
        # Collect existing numeric staff numbers from DB
        existing_numeric_staff_nos = set()
        try:
            for r in db.query(Asset.staff_no).all():
                val = r[0]
                if val and str(val).isdigit():
                    existing_numeric_staff_nos.add(int(val))
        except Exception:
            pass

        # Collect from Excel
        for _, val in df[staff_col].items():
            val_clean = clean_value(val)
            if val_clean and str(val_clean).isdigit():
                existing_numeric_staff_nos.add(int(val_clean))

        next_staff_no = max(existing_numeric_staff_nos) + 1 if existing_numeric_staff_nos else 90000

        def normalize_str(s):
            if pd.isna(s) or s is None:
                return ""
            return " ".join(str(s).strip().upper().split())

        for index, row in df.iterrows():
            raw_staff = clean_value(row[staff_col])
            if not raw_staff:
                continue

            name_norm = normalize_str(row[name_col])
            dept_norm = normalize_str(row[dept_col]) if dept_col and dept_col in df.columns else ""
            identity_key = (raw_staff, name_norm, dept_norm)

            if identity_key not in assigned_staff_map:
                # Check if this raw_staff has already been assigned to someone else
                other_uses = [k for k in assigned_staff_map.keys() if k[0] == raw_staff]
                if not other_uses:
                    assigned_staff_map[identity_key] = raw_staff
                else:
                    while next_staff_no in existing_numeric_staff_nos:
                        next_staff_no += 1
                    new_staff = str(next_staff_no)
                    assigned_staff_map[identity_key] = new_staff
                    existing_numeric_staff_nos.add(next_staff_no)
                    next_staff_no += 1
    
    for index, row in df.iterrows():
        if index in orange_rows:
            skipped_count += 1
            continue
        try:
            raw_tagging_no = row[tagging_col]
            if pd.isna(raw_tagging_no):
                error_count += 1
                errors.append(f"Row {index + 2}: 'TAGGING NO.' is empty.")
                continue
                
            try:
                tagging_no = int(float(str(raw_tagging_no).strip()))
            except Exception:
                error_count += 1
                errors.append(f"Row {index + 2}: 'TAGGING NO.' '{raw_tagging_no}' is not a valid integer.")
                continue
                
            # Prevent duplicate tagging_no
            existing = db.query(Asset).filter(Asset.tagging_no == tagging_no).first()
            if existing:
                skipped_count += 1
                continue
                
            asset_data = {"tagging_no": tagging_no}

            # Lookup resolved staff_no
            resolved_staff = None
            if staff_col_candidates and name_col_candidates:
                raw_staff = clean_value(row[staff_col_candidates[0]])
                raw_name = clean_value(row[name_col_candidates[0]])
                raw_dept = clean_value(row[dept_col_candidates[0]]) if dept_col_candidates else None
                if raw_staff and raw_name:
                    name_norm = " ".join(str(raw_name).strip().upper().split())
                    dept_norm = " ".join(str(raw_dept).strip().upper().split()) if raw_dept else ""
                    identity_key = (raw_staff, name_norm, dept_norm)
                    resolved_staff = assigned_staff_map.get(identity_key, raw_staff)
                else:
                    resolved_staff = raw_staff
            
            for col in df.columns:
                col_clean = str(col).strip().lower().replace(" ", "").replace(".", "").replace("_", "")
                
                # Exclude Monitor columns
                if "monitor" in col_clean:
                    continue
                    
                val = clean_value(row[col])
                
                # Map standard columns
                if col_clean in ("orclrollstat", "orclrollstatus"):
                    asset_data["orcl_roll_stat"] = val
                elif col_clean in ("staffno", "staffnumber"):
                    asset_data["staff_no"] = resolved_staff
                elif col_clean in ("pno", "pnumber"):
                    asset_data["p_no"] = val
                elif col_clean in ("name", "employeename"):
                    asset_data["name"] = val
                elif col_clean in ("deptt", "dept", "department"):
                    asset_data["deptt"] = val
                elif col_clean == "section":
                    asset_data["section"] = val
                elif col_clean == "location":
                    asset_data["location"] = val
                elif col_clean in ("lotid", "pclotid"):
                    asset_data["lot_id"] = val
                elif col_clean == "pcmake":
                    asset_data["pc_make"] = val
                elif col_clean == "pcmodel":
                    asset_data["pc_model"] = val
                elif col_clean in ("pcslno", "pcserial", "pcserialno", "pcserialnumber"):
                    asset_data["pc_sl_no"] = val
                elif col_clean == "mfdlotid":
                    continue
                elif col_clean == "mfdmake":
                    asset_data["mfd_make"] = val
                elif col_clean == "mfdmodel":
                    asset_data["mfd_model"] = val
                elif col_clean in ("mfdslno", "mfdserial", "mfdserialno"):
                    asset_data["mfd_sl_no"] = val
                elif col_clean == "printerlotid":
                    continue
                elif col_clean == "printermake":
                    asset_data["printer_make"] = val
                elif col_clean == "printermodel":
                    asset_data["printer_model"] = val
                elif col_clean in ("printerslno", "printerserial", "printerserialno"):
                    asset_data["printer_sl_no"] = val
                elif col_clean == "scannerlotid":
                    continue
                elif col_clean == "scannermake":
                    asset_data["scanner_make"] = val
                elif col_clean == "scannermodel":
                    asset_data["scanner_model"] = val
                elif col_clean in ("scannerslno", "scannerserial", "scannerserialno"):
                    asset_data["scanner_sl_no"] = val
                elif col_clean == "upsmake":
                    asset_data["ups_make"] = val
                elif col_clean == "upsmodel":
                    asset_data["ups_model"] = val
                elif col_clean == "hostname":
                    asset_data["host_name"] = val
                elif col_clean in ("macaddress", "mac"):
                    asset_data["mac_address"] = val
                elif col_clean == "os":
                    asset_data["os"] = val
                elif col_clean == "ram":
                    asset_data["ram"] = val
                elif col_clean == "domain":
                    asset_data["domain"] = val
                elif col_clean == "trinetra":
                    asset_data["trinetra"] = val

            db_asset = Asset(**asset_data)
            db.add(db_asset)
            success_count += 1
            
            if success_count % 100 == 0:
                db.commit()
                
        except Exception as err:
            error_count += 1
            errors.append(f"Row {index + 2}: Exception during import - {str(err)}")
            
    db.commit()
    
    return ImportSummary(
        total_records=total_records,
        success_count=success_count,
        error_count=error_count,
        skipped_count=skipped_count,
        errors=errors[:50]
    )

def export_assets_to_excel(assets_list: List[Asset]) -> bytes:
    data = []
    for asset in assets_list:
        data.append({
            "ORCL_ROLL_STAT": asset.orcl_roll_stat,
            "TAGGING NO.": asset.tagging_no,
            "Staff No.": asset.staff_no,
            "P. No.": asset.p_no,
            "Name": asset.name,
            "Deptt.": asset.deptt,
            "Section": asset.section,
            "Location": asset.location,
            "LOT ID": asset.lot_id,
            "PC Make": asset.pc_make,
            "PC Model": asset.pc_model,
            "PC Sl. No.": asset.pc_sl_no,
            "MFD MAKE": asset.mfd_make,
            "MFD MODEL": asset.mfd_model,
            "MFD SL. NO.": asset.mfd_sl_no,
            "Printer Make": asset.printer_make,
            "Printer Model": asset.printer_model,
            "Printer Sl. No.": asset.printer_sl_no,
            "Scanner Make": asset.scanner_make,
            "Scanner Model": asset.scanner_model,
            "Scanner Sl.No.": asset.scanner_sl_no,
            "UPS MAKE": asset.ups_make,
            "UPS MODEL": asset.ups_model,
            "HOST NAME": asset.host_name,
            "MAC ADDRESS": asset.mac_address,
            "OS": asset.os,
            "RAM": asset.ram,
            "DOMAIN": asset.domain,
            "TRINETRA": asset.trinetra,
        })
        
    df = pd.DataFrame(data)
    
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name="Assets")
    
    return output.getvalue()
