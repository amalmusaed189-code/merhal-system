@echo off
chcp 65001 >nul
title Merhal
cd /d "%~dp0"

rem ---- 1. Node.js must be installed ----
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install Node.js 24 LTS from https://nodejs.org and run this file again.
  pause
  exit /b 1
)

rem ---- 2. Settings file ----
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo A new settings file .env was created.
  echo Write your MySQL password in DB_PASSWORD and an admin password in ADMIN_PASSWORD, save, close Notepad, then run start.bat again.
  notepad ".env"
  pause
  exit /b 1
)

rem ---- 3. Libraries (first run only) ----
if not exist "node_modules" (
  echo Installing libraries, please wait...
  call npm ci --ignore-scripts --no-fund --no-audit
  if errorlevel 1 (
    echo Installing the libraries failed. Check the internet connection and try again.
    pause
    exit /b 1
  )
)

rem ---- 4. Database: creates tables, admin and demo data on the first run ----
node --env-file=.env db/setup.js
if errorlevel 1 (
  echo.
  echo Database setup failed. Read the message above. Is MySQL running and is DB_PASSWORD in .env correct?
  pause
  exit /b 1
)

rem ---- 5. Start the website and open the browser ----
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000"
echo.
echo Keep this window open while you use the website. Press Ctrl+C to stop it.
node --env-file=.env src/server.js
pause
