# NEXORA — AI Personal Assistant

A local full-stack productivity workspace built with React, FastAPI, SQLAlchemy and PostgreSQL.

## Current features
- Dashboard and navigation
- Tasks: create, list, complete and delete (PostgreSQL)
- Smart Notes: create, list and delete (PostgreSQL)
- AI Chat interface preview (not connected to an AI model yet)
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
Edit `backend/.env` locally and replace the PostgreSQL password. Create a PostgreSQL database named `nexora_db` in pgAdmin.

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
- The AI Chat is a UI preview only. A real AI provider and private API key have not been configured.
- Keep `backend/.env` private. Never commit it or share its contents.
- The `.gitignore` excludes `.env`, virtual environments and node_modules.
