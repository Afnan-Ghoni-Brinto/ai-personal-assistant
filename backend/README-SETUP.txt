NEXORA BACKEND SETUP (Windows PowerShell)

1. Open PowerShell in this backend folder:
   cd C:\ai-personal-assistant\backend

2. Create the virtual environment (skip if .venv already exists):
   py -m venv .venv

3. Install dependencies:
   .venv\Scripts\python.exe -m pip install -r requirements.txt

4. Copy .env.example to .env:
   Copy-Item .env.example .env

5. Open .env in VS Code and replace YOUR_POSTGRES_PASSWORD with your PostgreSQL password.
   Keep this password private. Do not upload .env to GitHub.
   If the password contains URL characters such as @ or #, URL-encode those characters.

6. Confirm PostgreSQL is running and the database nexora_db exists in pgAdmin.

7. Create the tables:
   .venv\Scripts\python.exe -m app.db.init_db

8. Start the API:
   .venv\Scripts\python.exe -m uvicorn app.main:app --reload

9. Open:
   http://127.0.0.1:8000/docs

Keep the backend terminal open while using the frontend.
