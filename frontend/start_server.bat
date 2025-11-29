@echo off
chcp 65001 >nul
echo ====================================
echo   GEOwl - Запуск локального сервера
echo ====================================
echo.
echo Запускаю веб-сервер для frontend...
echo.
echo После запуска откройте в браузере:
echo   http://localhost:8000
echo.
echo Для остановки: Ctrl+C
echo ====================================
echo.

cd /d "%~dp0"
python -m http.server 8000

pause

