from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes import api_router

app = FastAPI(
    title=settings.app_name,
    description="Backend API for the NEXORA AI Personal Assistant.",
    version="0.1.0",
)

# Development frontend address. We can update this when deployment begins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")


@app.get("/", tags=["Root"])
def root():
    return {"message": "Welcome to NEXORA API", "docs": "/docs"}
