from unittest.mock import MagicMock

from sqlalchemy import text

import app.api.endpoints.chat as chat
from app.core.config import settings
from app.db.schema_upgrade import upgrade
from app.db.session import engine
from tests.conftest import auth, register


def fake_ai(reply="Hello!"):
    fake = MagicMock()
    r = MagicMock(); c = MagicMock(); c.message.content = reply
    r.choices = [c]; r.model = "test-model"
    fake.chat.completions.create.return_value = r
    chat._client = fake
    return fake


# ---- accounts ----
def test_register_login_and_me(client):
    h = auth(client)
    assert client.get("/api/auth/me", headers=h).json() == {"username": "alice"}
    ok = client.post("/api/auth/login", json={"username": "ALICE", "password": "password123"})
    assert ok.status_code == 200 and ok.json()["username"] == "alice"
    bad = client.post("/api/auth/login", json={"username": "alice", "password": "wrong-password"})
    assert bad.status_code == 401 and "Wrong username or password" in bad.json()["detail"]
    nobody = client.post("/api/auth/login", json={"username": "nobody", "password": "whatever123"})
    assert nobody.status_code == 401 and nobody.json()["detail"] == bad.json()["detail"]


def test_register_validation(client):
    assert register(client, "ab").status_code == 400
    assert register(client, "has space").status_code == 400
    assert register(client, "alice", "short").status_code == 400
    assert register(client, "alice").status_code == 201
    assert register(client, "Alice").status_code == 409


def test_password_is_not_stored_in_plain_text(client):
    register(client)
    with engine.connect() as conn:
        stored = conn.execute(text("SELECT password_hash FROM users")).scalar()
    assert stored.startswith("scrypt$") and "password123" not in stored


def test_invite_code(client, monkeypatch):
    monkeypatch.setattr(settings, "invite_code", "friends-only")
    assert client.get("/api/auth/config").json() == {"invite_required": True}
    assert register(client, "alice", invite="nope").status_code == 403
    assert register(client, "alice", invite="friends-only").status_code == 201


def test_endpoints_need_sign_in(client):
    for path in ("/api/tasks/", "/api/notes/", "/api/chat/status"):
        assert client.get(path).status_code == 401
    assert client.get("/api/tasks/", headers={"Authorization": "Bearer garbage"}).status_code == 401


def test_login_attempts_are_limited(client):
    codes = [client.post("/api/auth/login", json={"username": "x", "password": "y"}).status_code for _ in range(22)]
    assert 429 in codes


# ---- privacy ----
def test_users_cannot_see_or_change_each_others_data(client):
    a, b = auth(client, "alice"), auth(client, "bobby")
    task = client.post("/api/tasks/", json={"title": "Alice secret"}, headers=a).json()
    note = client.post("/api/notes/", json={"title": "Alice note", "content": "private"}, headers=a).json()

    assert client.get("/api/tasks/", headers=b).json() == []
    assert client.get("/api/notes/", headers=b).json() == []
    assert client.patch(f"/api/tasks/{task['id']}", json={"completed": True}, headers=b).status_code == 404
    assert client.delete(f"/api/tasks/{task['id']}", headers=b).status_code == 404
    assert client.patch(f"/api/notes/{note['id']}", json={"title": "hacked"}, headers=b).status_code == 404
    assert client.delete(f"/api/notes/{note['id']}", headers=b).status_code == 404

    assert [t["title"] for t in client.get("/api/tasks/", headers=a).json()] == ["Alice secret"]
    assert client.get("/api/notes/", headers=a).json()[0]["content"] == "private"


def test_ai_only_sees_own_workspace(client):
    a, b = auth(client, "alice"), auth(client, "bobby")
    client.post("/api/tasks/", json={"title": "Alice private task"}, headers=a)
    fake = fake_ai()
    client.post("/api/chat/", json={"messages": [{"role": "user", "content": "hi"}]}, headers=b)
    system = fake.chat.completions.create.call_args.kwargs["messages"][0]["content"]
    assert "Alice private task" not in system


def test_delete_account_removes_everything(client):
    h = auth(client)
    client.post("/api/tasks/", json={"title": "t"}, headers=h)
    assert client.delete("/api/auth/me", headers=h).status_code == 204
    assert client.get("/api/tasks/", headers=h).status_code == 401
    with engine.connect() as conn:
        assert conn.execute(text("SELECT count(*) FROM tasks")).scalar() == 0


def test_input_limits(client):
    h = auth(client)
    assert client.post("/api/tasks/", json={"title": "x" * 201}, headers=h).status_code == 400
    assert client.post("/api/notes/", json={"title": "ok", "content": "x" * 20001}, headers=h).status_code == 400


# ---- AI ----
def test_chat_works_and_is_rate_limited(client):
    h = auth(client)
    fake_ai("Sure thing")
    body = {"messages": [{"role": "user", "content": "hi"}]}
    for _ in range(3):
        r = client.post("/api/chat/", json=body, headers=h)
        assert r.status_code == 200 and r.json()["reply"] == "Sure thing"
    limited = client.post("/api/chat/", json=body, headers=h)
    assert limited.status_code == 429 and "fast" in limited.json()["detail"]


def test_chat_validates_conversation(client):
    h = auth(client)
    fake_ai()
    r = client.post("/api/chat/", json={"messages": [{"role": "assistant", "content": "hi"}]}, headers=h)
    assert r.status_code == 400


# ---- upgrading an old single-user database ----
def test_old_data_is_claimed_by_first_account(client):
    with engine.begin() as conn:
        conn.execute(text("DROP TABLE tasks"))
        conn.execute(text("CREATE TABLE tasks (id INTEGER PRIMARY KEY, title VARCHAR(200) NOT NULL, completed BOOLEAN NOT NULL DEFAULT 0, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)"))
        conn.execute(text("INSERT INTO tasks (title) VALUES ('Old task from v2')"))
    upgrade(engine)  # adds user_id, as happens at startup
    first = auth(client, "afnan")
    second = auth(client, "friend")
    assert [t["title"] for t in client.get("/api/tasks/", headers=first).json()] == ["Old task from v2"]
    assert client.get("/api/tasks/", headers=second).json() == []


def test_postgres_urls_are_normalised():
    from app.db.session import normalize_url
    assert normalize_url("postgres://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert normalize_url("postgresql://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert normalize_url("sqlite:///x.db") == "sqlite:///x.db"
