import os

# Read DATABASE_URL and translate postgres:// to postgresql:// if needed for SQLAlchemy
db_url = os.getenv("DATABASE_URL", "sqlite:///./sail_dashboard.db")
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)

DATABASE_URL = db_url
SECRET_KEY = os.getenv("SECRET_KEY", "60e10dcfa14d9bdeefbf5d55b8ef9d4e5f963a8a3a9a7b9c6f2a24c5e3d7a8b9")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*")

# List of staff numbers to exclude from all queries, dashboards, and reports
EXCLUDED_STAFF_NOS = [
    s.strip() for s in os.getenv("EXCLUDED_STAFF_NOS", "87808").split(",") if s.strip()
]

