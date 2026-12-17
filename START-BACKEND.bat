@echo off
title NEXORA Backend
cd /d "%~dp0backend"

if not exist ".venv\Scripts\python.exe" (
    echo Creating Python virtual environment...
    py -m venv .venv
    if errorlevel 1 (
        echo Could not create the virtual environment. Check that Python is installed.
        pause
        exit /b 1
    )
)

if not exist ".env" (
    echo backend\.env was not found. Creating it from .env.example...
    copy ".env.example" ".env" >nul
    echo Open backend\.env and paste your free AI_API_KEY from https://console.groq.com/keys
    echo Then run this file again. Chat will not work until the key is added.
    pause
    exit /b 1
)

echo Installing or checking backend packages...
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 (
    echo Package installation failed.
    pause
    exit /b 1
)

echo.
echo Starting NEXORA API (the local database is created automatically)...
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload
pause
