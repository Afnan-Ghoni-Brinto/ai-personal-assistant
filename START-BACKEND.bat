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
    echo ERROR: backend\.env was not found.
    echo Copy backend\.env.example to backend\.env and add your PostgreSQL password.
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
echo Checking and creating NEXORA database tables...
".venv\Scripts\python.exe" -m app.db.init_db
if errorlevel 1 (
    echo.
    echo Database setup failed. Check that PostgreSQL is running,
    echo database nexora_db exists, and backend\.env has the correct password.
    pause
    exit /b 1
)

echo.
echo Starting NEXORA API...
".venv\Scripts\python.exe" -m uvicorn app.main:app --reload
pause
