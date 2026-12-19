from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.note import Note
from app.models.user import User
from app.schemas.note import NoteCreate, NoteRead, NoteUpdate

router = APIRouter()
MAX_CONTENT = 20000


def _owned(db: Session, note_id: int, user: User) -> Note:
    note = db.scalar(select(Note).where(Note.id == note_id, Note.user_id == user.id))
    if note is None:
        raise HTTPException(status_code=404, detail="Note not found.")
    return note


def _check(title: str | None, content: str | None) -> None:
    if title is not None and len(title) > 200:
        raise HTTPException(status_code=400, detail="Note title is too long (200 characters at most).")
    if content is not None and len(content) > MAX_CONTENT:
        raise HTTPException(status_code=400, detail=f"Note text is too long ({MAX_CONTENT} characters at most).")


@router.get("/", response_model=list[NoteRead])
def list_notes(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.scalars(select(Note).where(Note.user_id == user.id).order_by(Note.id.desc())).all()


@router.post("/", response_model=NoteRead, status_code=201)
def create_note(payload: NoteCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    title = payload.title.strip()
    if not title:
        raise HTTPException(status_code=400, detail="Note title cannot be empty.")
    _check(title, payload.content)
    note = Note(title=title, content=payload.content, user_id=user.id)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.patch("/{note_id}", response_model=NoteRead)
def update_note(note_id: int, payload: NoteUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    note = _owned(db, note_id, user)
    changes = payload.model_dump(exclude_unset=True)
    if "title" in changes and changes["title"] is not None:
        changes["title"] = changes["title"].strip()
        if not changes["title"]:
            raise HTTPException(status_code=400, detail="Note title cannot be empty.")
    _check(changes.get("title"), changes.get("content"))
    for key, value in changes.items():
        setattr(note, key, value)
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}", status_code=204)
def delete_note(note_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    db.delete(_owned(db, note_id, user))
    db.commit()
    return None
