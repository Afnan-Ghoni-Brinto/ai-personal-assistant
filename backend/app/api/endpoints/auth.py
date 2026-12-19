import hmac
import re

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.limits import limiter
from app.core.security import DUMMY_HASH, create_token, hash_password, verify_password
from app.db.session import get_db
from app.models.note import Note
from app.models.task import Task
from app.models.user import User
from app.schemas.auth import AuthConfig, AuthResponse, LoginRequest, RegisterRequest

router = APIRouter()
USERNAME = re.compile(r"^[a-z0-9_.-]{3,30}$")


def _ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


def _throttle(request: Request) -> None:
    limiter.check(f"auth:{_ip(request)}", 20, 600,
                  "Too many sign-in attempts. Please wait a few minutes and try again.")


@router.get("/config", response_model=AuthConfig)
def auth_config():
    return AuthConfig(invite_required=bool(settings.invite_code))


@router.post("/register", response_model=AuthResponse, status_code=201)
def register(payload: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    _throttle(request)
    if settings.invite_code and not hmac.compare_digest(payload.invite.strip(), settings.invite_code):
        raise HTTPException(status_code=403, detail="That invite code isn't right. Ask the person who shared NEXORA with you.")
    username = payload.username.strip().lower()
    if not USERNAME.match(username):
        raise HTTPException(status_code=400, detail="Usernames use 3 to 30 letters, numbers, dots, dashes or underscores.")
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Your password needs at least 8 characters.")
    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(status_code=409, detail="That username is taken. Try another one.")

    first_user = (db.scalar(select(func.count()).select_from(User)) or 0) == 0
    user = User(username=username, password_hash=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    if first_user:
        # Tasks and notes from older single-user versions belong to the first account.
        db.execute(update(Task).where(Task.user_id.is_(None)).values(user_id=user.id))
        db.execute(update(Note).where(Note.user_id.is_(None)).values(user_id=user.id))
        db.commit()
    return AuthResponse(token=create_token(user.id), username=user.username)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    _throttle(request)
    user = db.scalar(select(User).where(User.username == payload.username.strip().lower()))
    ok = verify_password(payload.password, user.password_hash if user else DUMMY_HASH)
    if not user or not ok:
        raise HTTPException(status_code=401, detail="Wrong username or password.")
    return AuthResponse(token=create_token(user.id), username=user.username)


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {"username": user.username}


@router.delete("/me", status_code=204)
def delete_account(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Deletes the account and everything in it."""
    for model in (Task, Note):
        for row in db.scalars(select(model).where(model.user_id == user.id)).all():
            db.delete(row)
    db.delete(user)
    db.commit()
    return None
