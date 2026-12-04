@echo off
cd /d "%~dp0"
echo.
echo  === kickoff-night build ===
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0build.ps1"
echo.
pause
