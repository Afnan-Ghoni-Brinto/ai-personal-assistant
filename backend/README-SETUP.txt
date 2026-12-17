NEXORA backend setup (Windows)

1. Open PowerShell and go to the backend folder:
   cd C:\ai-personal-assistant\backend
2. Create the virtual environment:
   py -m venv .venv
3. Install packages:
   .venv\Scripts\python.exe -m pip install -r requirements.txt
4. Create your private settings file:
   Copy-Item .env.example .env
5. Open .env and paste your free AI_API_KEY from https://console.groq.com/keys
   Keep it private. Do not upload .env to GitHub.
6. Start the backend (the SQLite database is created automatically):
   .venv\Scripts\python.exe -m uvicorn app.main:app --reload
7. API docs: http://127.0.0.1:8000/docs
