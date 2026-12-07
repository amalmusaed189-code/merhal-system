@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Stop the website first: press Ctrl+C in the start.bat window.
echo Restoring the LATEST backup. To restore another one: node --env-file=.env db/restore.js merhal-YYYYMMDD-HHMMSS.mbk
node --env-file=.env db/restore.js latest
pause
