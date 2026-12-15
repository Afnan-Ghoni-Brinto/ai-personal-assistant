from fastapi import APIRouter
from sqlalchemy import text
from app.db.session import engine

router = APIRouter()


@router.get("/health")
def health_check():
    return {"status": "ok", "service": "NEXORA API"}


@router.get("/health/database")
def database_health():
    # This checks the actual PostgreSQL connection.
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"status": "connected", "database": "PostgreSQL"}
