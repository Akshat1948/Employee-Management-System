from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, func
from datetime import datetime
from typing import Optional, List, Dict, Any
from models import User, Asset
from schemas import UserCreate, UserUpdate, AssetCreate, AssetUpdate
from auth import get_password_hash

# ==========================================
# USER CRUD
# ==========================================

def get_user_by_username(db: Session, username: str):
    return db.query(User).filter(User.username == username).first()

def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()

def get_users(db: Session, skip: int = 0, limit: int = 100):
    return db.query(User).offset(skip).limit(limit).all()

def create_user(db: Session, user_in: UserCreate) -> User:
    hashed_password = get_password_hash(user_in.password)
    db_user = User(
        username=user_in.username,
        hashed_password=hashed_password,
        full_name=user_in.full_name,
        role=user_in.role,
        staff_number=user_in.staff_number,
        department=user_in.department,
        status=user_in.status
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user(db: Session, db_user: User, user_in: UserUpdate) -> User:
    for field, val in user_in.model_dump(exclude_unset=True).items():
        setattr(db_user, field, val)
    db.commit()
    db.refresh(db_user)
    return db_user

def reset_user_password(db: Session, db_user: User, new_password: str) -> User:
    db_user.hashed_password = get_password_hash(new_password)
    db.commit()
    db.refresh(db_user)
    return db_user

def delete_user(db: Session, db_user: User) -> None:
    db.delete(db_user)
    db.commit()

# ==========================================
# ASSET CRUD
# ==========================================

def get_asset_by_id(db: Session, asset_id: int):
    return db.query(Asset).filter(Asset.id == asset_id).first()

def get_asset_by_tagging_no(db: Session, tagging_no: int):
    return db.query(Asset).filter(Asset.tagging_no == tagging_no).first()

def get_assets_query(
    db: Session,
    search: Optional[str] = None,
    department: Optional[str] = None,
    section: Optional[str] = None,
    location: Optional[str] = None,
    os: Optional[str] = None,
    pc_make: Optional[str] = None,
    printer_make: Optional[str] = None,
    scanner_make: Optional[str] = None,
    mfd_make: Optional[str] = None,
    ups_make: Optional[str] = None,
    staff_no: Optional[str] = None,
    restrict_dept: Optional[str] = None,
):
    query = db.query(Asset)

    # Exclude specific employee records
    from config import EXCLUDED_STAFF_NOS
    if EXCLUDED_STAFF_NOS:
        query = query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))

    # Role level restrictions
    if staff_no:
        query = query.filter(Asset.staff_no == staff_no)
    elif restrict_dept:
        query = query.filter(Asset.deptt == restrict_dept)

    # Search (Employee Name, Staff Number, Department, Section, Location, Host Name, Mac address/IP, serials)
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            or_(
                Asset.name.ilike(search_filter),
                Asset.staff_no.ilike(search_filter),
                Asset.deptt.ilike(search_filter),
                Asset.section.ilike(search_filter),
                Asset.location.ilike(search_filter),
                Asset.host_name.ilike(search_filter),
                Asset.mac_address.ilike(search_filter),
                Asset.pc_sl_no.ilike(search_filter),
                Asset.printer_sl_no.ilike(search_filter),
                Asset.scanner_sl_no.ilike(search_filter),
                Asset.mfd_sl_no.ilike(search_filter)
            )
        )

    # Filters
    if department:
        query = query.filter(Asset.deptt == department)
    if section:
        query = query.filter(Asset.section == section)
    if location:
        query = query.filter(Asset.location == location)
    if os:
        query = query.filter(Asset.os == os)
    if pc_make:
        query = query.filter(Asset.pc_make == pc_make)
    if printer_make:
        query = query.filter(Asset.printer_make == printer_make)
    if scanner_make:
        query = query.filter(Asset.scanner_make == scanner_make)
    if mfd_make:
        query = query.filter(Asset.mfd_make == mfd_make)
    if ups_make:
        query = query.filter(Asset.ups_make == ups_make)

    return query

def get_assets_paginated(
    db: Session,
    skip: int = 0,
    limit: int = 10,
    sort_by: str = "tagging_no",
    sort_order: str = "asc",
    **filters
):
    query = get_assets_query(db, **filters)
    
    # Sorting
    if hasattr(Asset, sort_by):
        col = getattr(Asset, sort_by)
        if sort_order == "desc":
            query = query.order_by(col.desc())
        else:
            query = query.order_by(col.asc())
    else:
        query = query.order_by(Asset.tagging_no.asc())

    total = query.count()
    items = query.offset(skip).limit(limit).all()
    return items, total

def create_asset(db: Session, asset_in: AssetCreate) -> Asset:
    db_asset = Asset(**asset_in.model_dump())
    db.add(db_asset)
    db.commit()
    db.refresh(db_asset)
    return db_asset

def update_asset(db: Session, db_asset: Asset, asset_in: AssetUpdate) -> Asset:
    for field, val in asset_in.model_dump(exclude_unset=True).items():
        setattr(db_asset, field, val)
    db.commit()
    db.refresh(db_asset)
    return db_asset

def delete_asset(db: Session, db_asset: Asset) -> None:
    db.delete(db_asset)
    db.commit()

# ==========================================
# ANALYTICS CRUD
# ==========================================

def get_unique_filter_values(db: Session):
    """Fetch all unique filter values to populate dropdowns in the UI."""
    return {
        "departments": [r[0] for r in db.query(Asset.deptt).distinct().all() if r[0]],
        "sections": [r[0] for r in db.query(Asset.section).distinct().all() if r[0]],
        "locations": [r[0] for r in db.query(Asset.location).distinct().all() if r[0]],
        "operating_systems": [r[0] for r in db.query(Asset.os).distinct().all() if r[0]],
        "pc_makes": [r[0] for r in db.query(Asset.pc_make).distinct().all() if r[0]],
        "printer_makes": [r[0] for r in db.query(Asset.printer_make).distinct().all() if r[0]],
        "scanner_makes": [r[0] for r in db.query(Asset.scanner_make).distinct().all() if r[0]],
        "mfd_makes": [r[0] for r in db.query(Asset.mfd_make).distinct().all() if r[0]],
        "ups_makes": [r[0] for r in db.query(Asset.ups_make).distinct().all() if r[0]],
    }

def get_unique_departments(db: Session) -> List[str]:
    """Fetch unique, alphabetically sorted department names from the database."""
    results = db.query(Asset.deptt).filter(Asset.deptt.isnot(None), Asset.deptt != "").distinct().order_by(Asset.deptt.asc()).all()
    return [r[0] for r in results]

def get_admin_dashboard_analytics(db: Session, department: Optional[str] = None):
    from config import EXCLUDED_STAFF_NOS
    
    # Base queries can be filtered if department is provided
    base_asset_query = db.query(Asset)
    base_employee_query = db.query(Asset.staff_no)
    base_dept_query = db.query(Asset.deptt)
    
    if EXCLUDED_STAFF_NOS:
        base_asset_query = base_asset_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        base_employee_query = base_employee_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        base_dept_query = base_dept_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        
    if department:
        base_asset_query = base_asset_query.filter(Asset.deptt == department)
        base_employee_query = base_employee_query.filter(Asset.deptt == department)
        base_dept_query = base_dept_query.filter(Asset.deptt == department)
        
    total_assets = base_asset_query.count()
    total_employees = base_employee_query.distinct().count()
    total_departments = base_dept_query.distinct().count()
    
    # Asset counts by checking existence of equipment fields
    total_pcs_query = db.query(Asset).filter(or_(Asset.pc_sl_no.isnot(None), Asset.pc_make.isnot(None)))
    total_printers_query = db.query(Asset).filter(or_(Asset.printer_sl_no.isnot(None), Asset.printer_make.isnot(None)))
    total_mfds_query = db.query(Asset).filter(or_(Asset.mfd_sl_no.isnot(None), Asset.mfd_make.isnot(None)))
    total_scanners_query = db.query(Asset).filter(or_(Asset.scanner_sl_no.isnot(None), Asset.scanner_make.isnot(None)))
    total_ups_query = db.query(Asset).filter(or_(Asset.ups_make.isnot(None), Asset.ups_model.isnot(None)))
    
    if EXCLUDED_STAFF_NOS:
        total_pcs_query = total_pcs_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        total_printers_query = total_printers_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        total_mfds_query = total_mfds_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        total_scanners_query = total_scanners_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        total_ups_query = total_ups_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        
    if department:
        total_pcs_query = total_pcs_query.filter(Asset.deptt == department)
        total_printers_query = total_printers_query.filter(Asset.deptt == department)
        total_mfds_query = total_mfds_query.filter(Asset.deptt == department)
        total_scanners_query = total_scanners_query.filter(Asset.deptt == department)
        total_ups_query = total_ups_query.filter(Asset.deptt == department)
        
    total_pcs = total_pcs_query.count()
    total_printers = total_printers_query.count()
    total_mfds = total_mfds_query.count()
    total_scanners = total_scanners_query.count()
    total_ups = total_ups_query.count()
    
    # Missing Tags Calculation (checking for missing AD domain tags)
    missing_tags_query = db.query(Asset).filter(or_(Asset.domain.is_(None), Asset.domain == ""))
    if EXCLUDED_STAFF_NOS:
        missing_tags_query = missing_tags_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
    if department:
        missing_tags_query = missing_tags_query.filter(Asset.deptt == department)
    missing_tags = missing_tags_query.count()

    # Assets by Department (top 10)
    dept_counts_query = db.query(Asset.deptt, func.count(Asset.id))
    if EXCLUDED_STAFF_NOS:
        dept_counts_query = dept_counts_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
    if department:
        dept_counts_query = dept_counts_query.filter(Asset.deptt == department)
    dept_counts = dept_counts_query.group_by(Asset.deptt)\
        .order_by(func.count(Asset.id).desc())\
        .limit(10).all()
    assets_by_department = [{"name": r[0] or "Unknown", "value": r[1]} for r in dept_counts]

    # Assets by Location (top 10)
    loc_counts_query = db.query(Asset.location, func.count(Asset.id))
    if EXCLUDED_STAFF_NOS:
        loc_counts_query = loc_counts_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
    if department:
        loc_counts_query = loc_counts_query.filter(Asset.deptt == department)
    loc_counts = loc_counts_query.group_by(Asset.location)\
        .order_by(func.count(Asset.id).desc())\
        .limit(10).all()
    assets_by_location = [{"name": r[0] or "Unknown", "value": r[1]} for r in loc_counts]

    # Asset Distribution (PCs vs Printers vs MFDs vs Scanners vs UPS)
    asset_distribution = [
        {"name": "PCs", "value": total_pcs},
        {"name": "Printers", "value": total_printers},
        {"name": "MFDs", "value": total_mfds},
        {"name": "Scanners", "value": total_scanners},
        {"name": "UPSs", "value": total_ups}
    ]

    return {
        "total_assets": total_assets,
        "total_employees": total_employees,
        "total_departments": total_departments,
        "total_pcs": total_pcs,
        "total_printers": total_printers,
        "total_mfds": total_mfds,
        "total_scanners": total_scanners,
        "missing_tags": missing_tags,
        "assets_by_department": assets_by_department,
        "assets_by_location": assets_by_location,
        "asset_distribution": asset_distribution
    }

def get_staff_head_dashboard_analytics(db: Session, department: str):
    from config import EXCLUDED_STAFF_NOS
    
    # Department assets
    base_query = db.query(Asset).filter(Asset.deptt == department)
    if EXCLUDED_STAFF_NOS:
        base_query = base_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        
    department_assets = base_query.count()
    
    total_pcs = base_query.filter(or_(Asset.pc_sl_no.isnot(None), Asset.pc_make.isnot(None))).count()
    total_printers = base_query.filter(or_(Asset.printer_sl_no.isnot(None), Asset.printer_make.isnot(None))).count()
    total_mfds = base_query.filter(or_(Asset.mfd_sl_no.isnot(None), Asset.mfd_make.isnot(None))).count()
    total_scanners = base_query.filter(or_(Asset.scanner_sl_no.isnot(None), Asset.scanner_make.isnot(None))).count()

    # Assets by Location in the department (top 10)
    loc_counts_query = db.query(Asset.location, func.count(Asset.id))\
        .filter(Asset.deptt == department)
        
    if EXCLUDED_STAFF_NOS:
        loc_counts_query = loc_counts_query.filter(or_(Asset.staff_no.is_(None), Asset.staff_no == "", ~Asset.staff_no.in_(EXCLUDED_STAFF_NOS)))
        
    loc_counts = loc_counts_query.group_by(Asset.location)\
        .order_by(func.count(Asset.id).desc())\
        .limit(10).all()
    assets_by_location = [{"name": r[0] or "Unknown", "value": r[1]} for r in loc_counts]

    return {
        "department_assets": department_assets,
        "total_pcs": total_pcs,
        "total_printers": total_printers,
        "total_mfds": total_mfds,
        "total_scanners": total_scanners,
        "assets_by_location": assets_by_location
    }
