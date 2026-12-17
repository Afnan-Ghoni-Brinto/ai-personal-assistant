@echo off
title NEXORA Frontend
cd /d "%~dp0frontend"

if not exist "package.json" (
    echo ERROR: frontend\package.json was not found.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installing frontend packages...
    call npm.cmd install
    if errorlevel 1 (
        echo Frontend package installation failed.
        pause
        exit /b 1
    )
)

echo Starting NEXORA website...
call npm.cmd run dev
pause
