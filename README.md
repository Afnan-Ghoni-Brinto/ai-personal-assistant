# NEXORA — AI Personal Assistant

A local full-stack productivity workspace built with React, FastAPI, SQLAlchemy and SQLite.

## Features
- Today: your open tasks, quick questions to the AI, and recent notes
- Tasks: add, tick off, filter and clear completed
- Notes: sticky notes you can search, edit and delete
- Ask AI: chat that can see your tasks and notes, with Copy and Save as note
- Study: study plans (add the steps to Tasks), simple explanations and practice quizzes
- Accounts: every person has private tasks and notes (optional invite code)
- Light and dark themes, works on phones

**Quick start (Windows):** double-click `START-NEXORA.bat`. See `HOW-TO-USE-AND-SHARE.md`.

**Put it online for friends:** follow `PUBLISH-ONLINE.md` (free hosting, about 30 minutes).

## Requirements
- Node.js and npm
- Python 3.11 or newer

## Developer setup

### 1. Backend
Open PowerShell:
```powershell
cd C:\ai-personal-assistant\backend
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `backend/.env` locally: paste your free `AI_API_KEY` from https://console.groq.com/keys (no credit card needed).

Then:
```powershell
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
