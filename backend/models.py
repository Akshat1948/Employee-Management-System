from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # ADMIN, STAFF_HEAD, STAFF
    staff_number = Column(String, index=True, nullable=True)  # Links to Asset.staff_no
    department = Column(String, nullable=True)
    status = Column(String, default="Active")  # Active, Inactive
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    # Logical relationship to Asset based on staff number.
    # Note: Using primaryjoin with foreign/remote since staff_number is not a primary key
    assets = relationship(
        "Asset",
        primaryjoin="foreign(Asset.staff_no) == remote(User.staff_number)",
        back_populates="user",
        viewonly=True
    )


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    
    # Original Columns from Excel
    orcl_roll_stat = Column(String, nullable=True)
    tagging_no = Column(Integer, unique=True, index=True, nullable=False)
    staff_no = Column(String, index=True, nullable=True)
    p_no = Column(String, nullable=True)
    name = Column(String, nullable=True)  # Employee Name from Excel
    deptt = Column(String, index=True, nullable=True)  # Department
    section = Column(String, nullable=True)
    location = Column(String, nullable=True)
    
    # PC Details
    lot_id = Column(String, nullable=True)
    pc_make = Column(String, nullable=True)
    pc_model = Column(String, nullable=True)
    pc_sl_no = Column(String, nullable=True)
    
    # Monitor details (Omitted as per requirement)
    
    # MFD Details
    mfd_make = Column(String, nullable=True)
    mfd_model = Column(String, nullable=True)
    mfd_sl_no = Column(String, nullable=True)
    
    # Printer Details
    printer_make = Column(String, nullable=True)
    printer_model = Column(String, nullable=True)
    printer_sl_no = Column(String, nullable=True)
    
    # Scanner Details
    scanner_make = Column(String, nullable=True)
    scanner_model = Column(String, nullable=True)
    scanner_sl_no = Column(String, nullable=True)
    
    # UPS Details
    ups_make = Column(String, nullable=True)
    ups_model = Column(String, nullable=True)
    
    # System Details
    host_name = Column(String, nullable=True)
    mac_address = Column(String, nullable=True)
    os = Column(String, nullable=True)
    ram = Column(String, nullable=True)
    domain = Column(String, nullable=True)
    trinetra = Column(String, nullable=True)
    
    # Metadata
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

    # Back-relationship to User
    user = relationship(
        "User",
        primaryjoin="foreign(Asset.staff_no) == remote(User.staff_number)",
        back_populates="assets",
        viewonly=True
    )
