import openai
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.limits import limiter
from app.db.session import get_db
from app.models.note import Note
from app.models.task import Task
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse, ChatStatus

router = APIRouter()

BASE_PROMPT = (
    "You are NEXORA, a friendly and practical personal AI assistant inside a "
    "productivity app. Help the user with planning, studying, writing and "
    "organizing their day. Be clear and concise. Use short lists only when they "
    "help. If you are unsure, say so instead of guessing."
)

STUDY_PROMPT = (
    "You are NEXORA's study coach for students. Be encouraging, accurate and practical. "
    "Follow the requested format exactly. Use simple words, short sentences and Markdown "
    "(headings, lists, bold) where it helps. If a topic is unclear, make a sensible assumption "
    "and say what you assumed in one short line."
)

_client: openai.OpenAI | None = None


def get_client() -> openai.OpenAI:
    global _client
    if not settings.ai_api_key:
        raise HTTPException(
            status_code=503,
            detail="AI is not configured. Add AI_API_KEY to backend/.env and restart the backend.",
        )
    if _client is None:
        _client = openai.OpenAI(api_key=settings.ai_api_key, base_url=settings.ai_base_url)
    return _client


def build_system_prompt(db: Session, include_context: bool, user: User) -> str:
    if not include_context:
        return BASE_PROMPT
    tasks = db.scalars(select(Task).where(Task.user_id == user.id).order_by(Task.id.desc()).limit(30)).all()
    notes = db.scalars(select(Note).where(Note.user_id == user.id).order_by(Note.id.desc()).limit(15)).all()

    parts = [BASE_PROMPT, "\nThe user's current workspace (for context only):"]
    open_tasks = [t.title for t in tasks if not t.completed]
    done_tasks = [t.title for t in tasks if t.completed]
    parts.append("Open tasks: " + ("; ".join(open_tasks) if open_tasks else "none"))
    parts.append("Completed tasks: " + ("; ".join(done_tasks) if done_tasks else "none"))
    if notes:
        parts.append("Recent notes:")
        for n in notes:
            body = (n.content or "").strip().replace("\n", " ")[:400]
            parts.append(f"- {n.title}: {body}")
    else:
        parts.append("Recent notes: none")
    parts.append(
        "Only mention the workspace when it is relevant to what the user asks. "
        "You cannot modify tasks or notes; suggest the user do it in the app."
    )
    return "\n".join(parts)


@router.get("/status", response_model=ChatStatus)
def chat_status(user: User = Depends(get_current_user)):
    return ChatStatus(configured=bool(settings.ai_api_key), model=settings.ai_model)


@router.post("/", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if payload.messages[-1].role != "user":
        raise HTTPException(status_code=400, detail="The last message must be from the user.")
    if payload.messages[0].role != "user":
        raise HTTPException(status_code=400, detail="The conversation must start with a user message.")

    client = get_client()
    limiter.check(f"ai-min:{user.id}", settings.ai_per_minute, 60,
                  "You're sending messages very fast. Wait a moment and try again.")
    limiter.check(f"ai-day:{user.id}", settings.ai_per_day, 86400,
                  "You've reached today's AI limit. It resets within 24 hours.")
    if payload.mode == "study":
        system = STUDY_PROMPT
    else:
        try:
            system = build_system_prompt(db, payload.use_workspace_context, user)
        except Exception:  # never let a database hiccup block the chat
            system = BASE_PROMPT

    try:
        response = client.chat.completions.create(
            model=settings.ai_model,
            max_tokens=settings.ai_max_tokens,
            messages=[{"role": "system", "content": system}]
            + [m.model_dump() for m in payload.messages],
        )
    except openai.AuthenticationError:
        raise HTTPException(status_code=502, detail="The AI API key was rejected. Check AI_API_KEY in backend/.env.")
    except openai.RateLimitError:
        raise HTTPException(status_code=429, detail="Free-tier rate limit reached. Please wait a minute and try again.")
    except openai.APIConnectionError:
        raise HTTPException(status_code=502, detail="Could not reach the AI service. Check your internet connection (or that Ollama is running).")
    except openai.NotFoundError:
        raise HTTPException(status_code=502, detail="AI model not found. Check AI_MODEL in backend/.env.")
    except openai.APIStatusError as exc:
        raise HTTPException(status_code=502, detail=f"AI service error ({exc.status_code}).")

    reply = (response.choices[0].message.content or "").strip() if response.choices else ""
    if not reply:
        reply = "I couldn't generate a response. Please try again."
    return ChatResponse(reply=reply, model=response.model or settings.ai_model)
