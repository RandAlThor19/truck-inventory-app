@echo off
echo ===================================================
echo Milk Equipment Parts - Catalog Updater
echo ===================================================
echo.

powershell.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0update-catalog.ps1"

echo.
echo Press any key to close this window...
pause >nul
