import os
import io
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from database import engine, Base, SessionLocal, get_db
from models import User, Asset
from schemas import (
    UserOut, UserCreate, UserUpdate, PasswordReset, LoginRequest, Token,
    AssetOut, AssetCreate, AssetUpdate, AdminDashboardAnalytics, StaffHeadDashboardAnalytics
)
from auth import (
    get_password_hash, verify_password, create_access_token, get_current_user,
    admin_only, staff_head_or_admin, any_authenticated
)
from crud import (
    get_user_by_username, get_user_by_id, get_users, create_user, update_user, reset_user_password, delete_user,
    get_asset_by_id, get_asset_by_tagging_no, get_assets_paginated, get_assets_query, create_asset, update_asset, delete_asset,
    get_unique_filter_values, get_admin_dashboard_analytics, get_staff_head_dashboard_analytics, get_unique_departments
)
from import_export import import_excel_data, export_assets_to_excel

app = FastAPI(title="SAIL Asset Management Dashboard API")

from config import CORS_ORIGINS

# Configure CORS
origins = [origin.strip() for origin in CORS_ORIGINS.split(",") if origin.strip()]
if "*" in origins or not origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )


def auto_generate_staff_users(db: Session):
    print("Auto-generating user accounts for all staff members...")
    from sqlalchemy import func
    from config import EXCLUDED_STAFF_NOS
    # Group assets by staff_no to find all unique employees
    query = db.query(
        Asset.staff_no,
        func.min(Asset.name).label("name"),
        func.min(Asset.deptt).label("deptt")
    ).filter(Asset.staff_no.isnot(None), Asset.staff_no != "")
    
    if EXCLUDED_STAFF_NOS:
        query = query.filter(~Asset.staff_no.in_(EXCLUDED_STAFF_NOS))
        
    records = query.group_by(Asset.staff_no).all()
    
    generated_count = 0
    for r in records:
        staff_no = str(r.staff_no).strip()
        if not staff_no:
            continue
            
        # Check if user already exists
        existing = db.query(User).filter(User.username == staff_no).first()
        if not existing:
            # We seed username = staff_no, password = sail_<staff_no>
            full_name = r.name or f"Staff Employee {staff_no}"
            db.add(User(
                username=staff_no,
                hashed_password=get_password_hash(f"sail_{staff_no}"),
                full_name=full_name.strip(),
                role="STAFF",
                staff_number=staff_no,
                department=r.deptt,
                status="Active"
            ))
            generated_count += 1
            if generated_count % 100 == 0:
                db.commit()
    db.commit()
    print(f"Auto-generated {generated_count} staff user accounts.")

# Startup Seeding and Table Creation
@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # 1. Seed admin
        admin = db.query(User).filter(User.username == "admin").first()
        if not admin:
            db.add(User(
                username="admin",
                hashed_password=get_password_hash("admin123"),
                full_name="Admin User",
                role="ADMIN",
                staff_number="ADMIN001",
                department="IT",
                status="Active"
            ))
        
        # 2. Seed Staff Head
        head = db.query(User).filter(User.username == "head001").first()
        if not head:
            db.add(User(
                username="head001",
                hashed_password=get_password_hash("head123"),
                full_name="ACVS Head",
                role="STAFF_HEAD",
                staff_number="89547",  # दिनेश कुमार in ACVS department
                department="ACVS",
                status="Active"
            ))
            
        # 3. Seed Staff
        staff = db.query(User).filter(User.username == "staff001").first()
        if not staff:
            db.add(User(
                username="staff001",
                hashed_password=get_password_hash("staff123"),
                full_name="Rajendra Kumar",
                role="STAFF",
                staff_number="87998",  # राजेन्द्र कुमार (Staff No. 87998)
                department="ACVS",
                status="Active"
            ))
            
        db.commit()

        # 4. Proactive excel auto-import if empty
        asset_count = db.query(Asset).count()
        if asset_count == 0:
            excel_path = "/Users/akshatojha/Downloads/sail data.xlsx"
            if os.path.exists(excel_path):
                print(f"Auto-importing assets from {excel_path}...")
                with open(excel_path, "rb") as f:
                    res = import_excel_data(db, f.read())
                    print(f"Auto-import complete: {res.success_count} success, {res.skipped_count} skipped, {res.error_count} errors.")
        
        # 5. Auto-generate staff logins for all imported assets
        auto_generate_staff_users(db)
    except Exception as e:
        print(f"Startup seeding error: {e}")
    finally:
        db.close()


# ==========================================
# AUTHENTICATION ENDPOINTS
# ==========================================

@app.post("/api/auth/login", response_model=Token)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_username(db, login_data.username)
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if user.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive. Contact admin."
        )
        
    access_token = create_access_token(data={"sub": user.username, "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "username": user.username,
        "full_name": user.full_name,
        "staff_number": user.staff_number,
        "department": user.department
    }

@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# ==========================================
# USER MANAGEMENT (ADMIN ONLY)
# ==========================================

@app.get("/api/users", response_model=List[UserOut], dependencies=[Depends(admin_only)])
def list_users(db: Session = Depends(get_db)):
    return get_users(db)

@app.post("/api/users", response_model=UserOut, dependencies=[Depends(admin_only)])
def add_user(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = get_user_by_username(db, user_in.username)
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    return create_user(db, user_in)

@app.put("/api/users/{user_id}", response_model=UserOut, dependencies=[Depends(admin_only)])
def update_user_details(user_id: int, user_in: UserUpdate, db: Session = Depends(get_db)):
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return update_user(db, db_user, user_in)

@app.put("/api/users/{user_id}/reset-password", response_model=UserOut, dependencies=[Depends(admin_only)])
def reset_password(user_id: int, pw_in: PasswordReset, db: Session = Depends(get_db)):
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    return reset_user_password(db, db_user, pw_in.new_password)

@app.delete("/api/users/{user_id}", dependencies=[Depends(admin_only)])
def remove_user(user_id: int, db: Session = Depends(get_db)):
    db_user = get_user_by_id(db, user_id)
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    delete_user(db, db_user)
    return {"message": "User deleted successfully"}


# ==========================================
# ASSETS MANAGEMENT ENDPOINTS
# ==========================================

@app.get("/api/assets/filters", response_model=dict, dependencies=[Depends(staff_head_or_admin)])
def get_filters(db: Session = Depends(get_db)):
    return get_unique_filter_values(db)

@app.get("/api/departments", response_model=List[str], dependencies=[Depends(any_authenticated)])
def get_departments(db: Session = Depends(get_db)):
    return get_unique_departments(db)

@app.get("/api/assets")
def list_assets(
    page: int = 1,
    limit: int = 10,
    search: Optional[str] = None,
    sort_by: str = "tagging_no",
    sort_order: str = "asc",
    department: Optional[str] = None,
    section: Optional[str] = None,
    location: Optional[str] = None,
    os: Optional[str] = None,
    pc_make: Optional[str] = None,
    printer_make: Optional[str] = None,
    scanner_make: Optional[str] = None,
    mfd_make: Optional[str] = None,
    ups_make: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skip = (page - 1) * limit
    
    # Enforce role scoping
    restrict_dept = None
    staff_no = None
    
    if current_user.role == "STAFF":
        staff_no = current_user.staff_number or "NON_EXISTENT_STAFF"
    elif current_user.role == "STAFF_HEAD":
        restrict_dept = current_user.department or "NON_EXISTENT_DEPT"

    items, total = get_assets_paginated(
        db=db,
        skip=skip,
        limit=limit,
        sort_by=sort_by,
        sort_order=sort_order,
        search=search,
        department=department,
        section=section,
        location=location,
        os=os,
        pc_make=pc_make,
        printer_make=printer_make,
        scanner_make=scanner_make,
        mfd_make=mfd_make,
        ups_make=ups_make,
        staff_no=staff_no,
        restrict_dept=restrict_dept
    )
    
    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit
    }

@app.post("/api/assets", response_model=AssetOut, dependencies=[Depends(staff_head_or_admin)])
def add_asset(asset_in: AssetCreate, db: Session = Depends(get_db)):
    existing = get_asset_by_tagging_no(db, asset_in.tagging_no)
    if existing:
        raise HTTPException(status_code=400, detail=f"Asset with Tagging No. {asset_in.tagging_no} already exists.")
    return create_asset(db, asset_in)

@app.put("/api/assets/{asset_id}", response_model=AssetOut, dependencies=[Depends(staff_head_or_admin)])
def update_asset_details(asset_id: int, asset_in: AssetUpdate, db: Session = Depends(get_db)):
    db_asset = get_asset_by_id(db, asset_id)
    if not db_asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return update_asset(db, db_asset, asset_in)

@app.delete("/api/assets/{asset_id}", dependencies=[Depends(admin_only)])
def remove_asset(asset_id: int, db: Session = Depends(get_db)):
    db_asset = get_asset_by_id(db, asset_id)
    if not db_asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    delete_asset(db, db_asset)
    return {"message": "Asset deleted successfully"}


# ==========================================
# IMPORT & EXPORT
# ==========================================

@app.post("/api/assets/import", dependencies=[Depends(admin_only)])
async def import_assets(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Only Excel files (.xlsx, .xls) are allowed.")
    contents = await file.read()
    summary = import_excel_data(db, contents)
    return summary

@app.get("/api/assets/export")
def export_assets(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if current_user.role == "STAFF":
        raise HTTPException(status_code=403, detail="Staff role does not have export permissions.")
        
    # Get assets based on role
    restrict_dept = current_user.department if current_user.role == "STAFF_HEAD" else None
    
    query = get_assets_query(db, restrict_dept=restrict_dept)
    assets_list = query.all()
    
    excel_bytes = export_assets_to_excel(assets_list)
    
    filename = "assets_export.xlsx"
    if current_user.role == "STAFF_HEAD":
        filename = f"{current_user.department}_assets_export.xlsx"
        
    return StreamingResponse(
        io.BytesIO(excel_bytes),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# ==========================================
# DASHBOARD / ANALYTICS
# ==========================================

@app.get("/api/dashboard/analytics")
def get_analytics(
    department: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "ADMIN":
        return get_admin_dashboard_analytics(db, department=department)
    elif current_user.role == "STAFF_HEAD":
        if not current_user.department:
            raise HTTPException(status_code=400, detail="User account is missing department assignment.")
        return get_staff_head_dashboard_analytics(db, current_user.department)
    elif current_user.role == "STAFF":
        # Staff get their own asset list rather than aggregated charts
        if not current_user.staff_number:
            return {"items": [], "total": 0}
        query = db.query(Asset).filter(Asset.staff_no == current_user.staff_number)
        items = query.all()
        return {
            "items": items,
            "total": len(items)
        }
    else:
        raise HTTPException(status_code=400, detail="Invalid user role.")
