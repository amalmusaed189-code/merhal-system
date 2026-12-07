@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Running the automated tests on a separate test database (Merhal_test). Your real data is not touched.
call npm run coverage
pause
