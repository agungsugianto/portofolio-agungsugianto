@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\share-online.ps1"
echo.
echo Akses ditutup. Tekan tombol apa saja untuk keluar.
pause >nul
