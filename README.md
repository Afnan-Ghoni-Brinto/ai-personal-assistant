# NEXORA — AI Personal Assistant

A local full-stack productivity workspace built with React, FastAPI, SQLAlchemy and PostgreSQL.

## Current features
- Dashboard and navigation
- Tasks: create, list, complete and delete (PostgreSQL)
- Smart Notes: create, list and delete (PostgreSQL)
- AI Chat using a free AI provider (Groq by default, or offline with Ollama); can see your tasks and notes if you allow it
- Study Assistant placeholder

## Requirements
- Node.js and npm
- Python 3.11 or newer
- PostgreSQL and pgAdmin

## Setup

### 1. Backend
Open PowerShell:
```powershell
cd C:\ai-personal-assistant\backend
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `backend/.env` locally: replace the PostgreSQL password and paste your free `AI_API_KEY` from https://console.groq.com/keys (no credit card needed). Create a PostgreSQL database named `nexora_db` in pgAdmin.

Then:
```powershell
.venv\Scripts\python.exe -m app.db.init_db
.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```
API docs: http://127.0.0.1:8000/docs

### 2. Frontend
Open a SECOND PowerShell terminal:
```powershell
cd C:\ai-personal-assistant\frontend
npm.cmd install
npm.cmd run dev
```
Open the local URL shown by Vite, normally http://localhost:5173.

## Important
- Start the backend before using Tasks or Smart Notes.
- AI Chat needs `AI_API_KEY` in `backend/.env`. Restart the backend after adding it.
- Keep `backend/.env` private. Never commit it or share its contents.
- The `.gitignore` excludes `.env`, virtual environments and node_modules.
