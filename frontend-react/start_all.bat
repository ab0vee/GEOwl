@echo off
chcp 65001 >nul
echo ====================================
echo   GEOwl - Запуск всех сервисов (React)
echo ====================================
echo.
echo Запускаю Backend API и React Frontend...
echo.
echo После запуска откройте в браузере:
echo   http://localhost:3000
echo.
echo Backend API будет доступен на:
echo   http://localhost:5000
echo.
echo Для остановки: Закройте оба окна (Ctrl+C в каждом)
echo ====================================
echo.

REM Запускаем Backend API в отдельном окне
start "GEOwl Backend API" cmd /k "cd ..\backend\scripts && run_api.bat"

REM Ждем немного, чтобы API успел запуститься
timeout /t 3 /nobreak >nul

REM Запускаем React dev сервер в отдельном окне
start "GEOwl React Frontend" cmd /k "npm run dev"

echo.
echo ✅ Оба сервера запущены!
echo.
echo Откройте браузер: http://localhost:3000
echo.
pause

