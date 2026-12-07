@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Creating a backup of the database and uploaded images...
node --env-file=.env db/backup.js
pause
