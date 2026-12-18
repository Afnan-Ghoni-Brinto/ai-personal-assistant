@echo off
title NEXORA
cd /d "%~dp0"

rem One-click launcher: runs the whole app at http://127.0.0.1:8000

if not exist "frontend\dist\index.html" (
    where npm.cmd >nul 2>nul
    if errorlevel 1 (
        echo The app is not built yet and Node.js is not installed.
        echo Install Node.js from https://nodejs.org, then run this file again.
        pause
        exit /b 1
    )
    echo Building the app. This happens once and takes about a minute...
    pushd frontend
    call npm.cmd install
    call npm.cmd run build
    popd
)

cd backend

if not exist ".venv\Scripts\python.exe" (
    echo Creating Python environment. This happens once...
    py -m venv .venv
    if errorlevel 1 (
        echo Could not create the Python environment. Check that Python 3.11 or newer is installed.
        pause
        exit /b 1
    )
)

if not exist ".env" (
    copy ".env.example" ".env" >nul
    echo.
    echo A settings file was created: backend\.env
    echo Open it and paste your free AI_API_KEY from https://console.groq.com/keys
    echo Then run START-NEXORA.bat again. Tasks and notes work without a key.
    echo.
    pause
    exit /b 1
)

echo Checking packages...
".venv\Scripts\python.exe" -m pip install -q -r requirements.txt
if errorlevel 1 (
    echo Package installation failed. Check your internet connection.
    pause
    exit /b 1
)

echo.
echo NEXORA is starting. Your browser will open in a few seconds.
echo Keep this window open while you use the app. Close it to stop NEXORA.
start "" cmd /c "timeout /t 4 >nul & start http://127.0.0.1:8000"
".venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000
pause
