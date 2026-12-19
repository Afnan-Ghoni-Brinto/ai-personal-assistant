from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app import models  # noqa: F401  (registers tables)
from app.api.routes import api_router
from app.core.config import settings
from app.db.schema_upgrade import upgrade
from app.db.session import Base, engine

app = FastAPI(
    title=settings.app_name,
    description="Backend API for the NEXORA personal productivity assistant.",
    version="3.0.0",
    docs_url="/docs" if settings.docs_enabled else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.docs_enabled else None,
)

# Create tables on startup, then upgrade databases made by older versions.
Base.metadata.create_all(bind=engine)
upgrade(engine)

origins = [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "same-origin")
    return response


app.include_router(api_router, prefix="/api")

# If the frontend has been built (frontend/dist), serve it from this same server.
DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

if (DIST / "index.html").exists():
    app.mount("/", StaticFiles(directory=DIST, html=True), name="web")
else:
    @app.get("/", tags=["Root"])
    def root():
        return {"message": "Welcome to NEXORA API", "docs": "/docs"}
