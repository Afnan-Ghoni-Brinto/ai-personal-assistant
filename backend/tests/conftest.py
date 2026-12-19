import os
import tempfile

# Use a throwaway database and settings before the app is imported.
_dir = tempfile.mkdtemp()
os.environ["DB_URL"] = f"sqlite:///{_dir}/test.db"
os.environ["SECRET_KEY"] = "test-secret-key-test-secret-key-1234"
os.environ["AI_API_KEY"] = "fake-key"
os.environ["AI_PER_MINUTE"] = "3"
os.environ["INVITE_CODE"] = ""

import pytest
from fastapi.testclient import TestClient

from app.core.limits import limiter
from app.db.session import Base, engine
from app.main import app


@pytest.fixture(autouse=True)
def clean():
    limiter.reset()
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


@pytest.fixture
def client():
    return TestClient(app)


def register(client, name="alice", password="password123", invite=""):
    r = client.post("/api/auth/register", json={"username": name, "password": password, "invite": invite})
    return r


def auth(client, name="alice"):
    r = register(client, name)
    assert r.status_code == 201, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}
