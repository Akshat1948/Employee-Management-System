import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from config import DATABASE_URL

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("database")

engine = None
SessionLocal = None

try:
    if DATABASE_URL.startswith("postgresql"):
        logger.info("Attempting to connect to PostgreSQL...")
        # Use a short timeout of 3 seconds so we fail-over quickly if not running
        engine = create_engine(DATABASE_URL, connect_args={"connect_timeout": 3})
        # Test connection
        conn = engine.connect()
        conn.close()
        logger.info("Connected to PostgreSQL successfully.")
    else:
        logger.info(f"Using database URL: {DATABASE_URL}")
        connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
        engine = create_engine(DATABASE_URL, connect_args=connect_args)
except Exception as e:
    logger.warning(f"Could not connect to PostgreSQL database: {e}")
    logger.warning("Falling back to local SQLite database: sqlite:///./sail_dashboard.db")
    engine = create_engine("sqlite:///./sail_dashboard.db", connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
