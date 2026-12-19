from fastapi import APIRouter
from app.api.endpoints import auth, health, tasks, notes, chat

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(tasks.router, prefix="/tasks", tags=["Tasks"])
api_router.include_router(notes.router, prefix="/notes", tags=["Notes"])
api_router.include_router(chat.router, prefix="/chat", tags=["Chat"])
