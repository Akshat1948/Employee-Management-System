from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

# ==========================================
# AUTHENTICATION & USER SCHEMAS
# ==========================================

class UserBase(BaseModel):
    username: str
    full_name: str
    role: str  # ADMIN, STAFF_HEAD, STAFF
    staff_number: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = "Active"

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    staff_number: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None

class PasswordReset(BaseModel):
    new_password: str

class UserOut(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class LoginRequest(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str
    full_name: str
    staff_number: Optional[str] = None
    department: Optional[str] = None

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None


# ==========================================
# ASSET SCHEMAS
# ==========================================

class AssetBase(BaseModel):
    orcl_roll_stat: Optional[str] = None
    tagging_no: int
    staff_no: Optional[str] = None
    p_no: Optional[str] = None
    name: Optional[str] = None
    deptt: Optional[str] = None
    section: Optional[str] = None
    location: Optional[str] = None
    
    # PC Details
    lot_id: Optional[str] = None
    pc_make: Optional[str] = None
    pc_model: Optional[str] = None
    pc_sl_no: Optional[str] = None
    
    # MFD Details
    mfd_make: Optional[str] = None
    mfd_model: Optional[str] = None
    mfd_sl_no: Optional[str] = None
    
    # Printer Details
    printer_make: Optional[str] = None
    printer_model: Optional[str] = None
    printer_sl_no: Optional[str] = None
    
    # Scanner Details
    scanner_make: Optional[str] = None
    scanner_model: Optional[str] = None
    scanner_sl_no: Optional[str] = None
    
    # UPS Details
    ups_make: Optional[str] = None
    ups_model: Optional[str] = None
    
    # System Details
    host_name: Optional[str] = None
    mac_address: Optional[str] = None
    os: Optional[str] = None
    ram: Optional[str] = None
    domain: Optional[str] = None
    trinetra: Optional[str] = None

class AssetCreate(AssetBase):
    pass

class AssetUpdate(BaseModel):
    orcl_roll_stat: Optional[str] = None
    staff_no: Optional[str] = None
    p_no: Optional[str] = None
    name: Optional[str] = None
    deptt: Optional[str] = None
    section: Optional[str] = None
    location: Optional[str] = None
    
    lot_id: Optional[str] = None
    pc_make: Optional[str] = None
    pc_model: Optional[str] = None
    pc_sl_no: Optional[str] = None
    
    mfd_make: Optional[str] = None
    mfd_model: Optional[str] = None
    mfd_sl_no: Optional[str] = None
    
    printer_make: Optional[str] = None
    printer_model: Optional[str] = None
    printer_sl_no: Optional[str] = None
    
    scanner_make: Optional[str] = None
    scanner_model: Optional[str] = None
    scanner_sl_no: Optional[str] = None
    
    ups_make: Optional[str] = None
    ups_model: Optional[str] = None
    
    host_name: Optional[str] = None
    mac_address: Optional[str] = None
    os: Optional[str] = None
    ram: Optional[str] = None
    domain: Optional[str] = None
    trinetra: Optional[str] = None

class AssetOut(AssetBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# ANALYTICS & DASHBOARD SCHEMAS
# ==========================================

class KeyValuePair(BaseModel):
    name: str
    value: int

class AdminDashboardAnalytics(BaseModel):
    total_assets: int
    total_employees: int
    total_departments: int
    total_pcs: int
    total_printers: int
    total_mfds: int
    total_scanners: int
    missing_tags: int
    assets_by_department: List[KeyValuePair]
    assets_by_location: List[KeyValuePair]
    asset_distribution: List[KeyValuePair]  # Breakdown by equipment type

class StaffHeadDashboardAnalytics(BaseModel):
    department_assets: int
    total_pcs: int
    total_printers: int
    total_mfds: int
    total_scanners: int
    assets_by_location: List[KeyValuePair]

class ImportSummary(BaseModel):
    total_records: int
    success_count: int
    error_count: int
    skipped_count: int
    errors: List[str]
