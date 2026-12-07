@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo This deletes ALL data in the Merhal database and loads the demo data again.
set /p ok=Type YES to continue: 
if /i not "%ok%"=="YES" exit /b 0
node --env-file=.env db/setup.js --reset
pause
