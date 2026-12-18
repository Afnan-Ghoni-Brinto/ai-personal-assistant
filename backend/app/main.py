from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app import models  # noqa: F401  (registers tables)
from app.api.routes import api_router
from app.core.config import settings
from app.db.session import Base, engine

app = FastAPI(
    title=settings.app_name,
    description="Local backend API for the NEXORA personal productivity assistant.",
    version="2.0.0",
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

# If the frontend has been built (frontend/dist), serve it from this same server.
# Then NEXORA runs as one program at http://127.0.0.1:8000.
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

if (DIST / "index.html").exists():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
else:
    @app.get("/", tags=["Root"])
    def root():
        return {"message": "Welcome to NEXORA API", "docs": "/docs"}
