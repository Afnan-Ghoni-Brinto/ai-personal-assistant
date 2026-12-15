NEXORA Phase 3 - FastAPI backend

1. Make sure PostgreSQL is installed and running.
2. Open pgAdmin and create a database named: nexora_db
3. Copy .env.example to a new file named .env.
4. Edit .env and replace YOUR_POSTGRES_PASSWORD with your PostgreSQL password.
   Keep the password private. Never upload .env to GitHub.
5. Open PowerShell in the backend folder:
      py -m venv .venv
      .venv\Scripts\Activate.ps1
      py -m pip install -r requirements.txt
      py -m uvicorn app.main:app --reload
6. Open http://127.0.0.1:8000/docs

If PowerShell blocks activation, use the virtual environment's Python directly:
      .venv\Scripts\python.exe -m pip install -r requirements.txt
      .venv\Scripts\python.exe -m uvicorn app.main:app --reload

Database tables are created in the next setup step; do not expect Tasks/Notes
endpoints to work until table initialization is added. Health endpoint works first.
