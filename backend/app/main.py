from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import api_router
from app.db.session import Base, engine
from app import models  # noqa: F401  (registers tables)

app = FastAPI(
    title=settings.app_name,
    description="Local backend API for the NEXORA personal productivity assistant.",
    version="1.0.0",
)

# Create tables automatically on startup.
Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

@app.get("/", tags=["Root"])
def root():
    return {"message": "Welcome to NEXORA API", "docs": "/docs"}
