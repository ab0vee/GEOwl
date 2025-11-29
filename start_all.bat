@echo off
chcp 65001 >nul
echo ====================================
echo   GEOwl - Запуск всех сервисов
echo ====================================
echo.
echo Запускаю Backend API и Frontend сервер...
echo.
echo После запуска откройте в браузере:
echo   http://localhost:8000
echo.
echo Backend API будет доступен на:
echo   http://localhost:5000
echo.
echo Для остановки: Закройте оба окна (Ctrl+C в каждом)
echo ====================================
echo.

REM Запускаем Backend API в отдельном окне
start "GEOwl Backend API" cmd /k "cd backend\scripts && run_api.bat"

REM Ждем немного, чтобы API успел запуститься
timeout /t 3 /nobreak >nul

REM Запускаем Frontend сервер в отдельном окне
start "GEOwl Frontend" cmd /k "cd frontend && python -m http.server 8000"

echo.
echo ✅ Оба сервера запущены!
echo.
echo Откройте браузер: http://localhost:8000
echo.
pause

