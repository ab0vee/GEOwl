@echo off
chcp 65001 >nul
cd /d "%~dp0\.."
echo ====================================
echo   GEOwl ML - Запуск API (без обучения)
echo ====================================
echo.

REM Проверка наличия модели
if not exist "models\geo_model.pkl" (
    echo [X] Модель не найдена!
    echo.
    echo Для обучения модели запустите:
    echo   python collect_data.py
    echo   python train_model.py
    echo.
    pause
    exit /b 1
)

echo [OK] Модель найдена: models\geo_model.pkl
echo.

REM Активация виртуального окружения
if not exist "venv" (
    echo [X] Виртуальное окружение не найдено!
    echo     Запустите: scripts\setup_and_run.bat
    pause
    exit /b 1
)

echo [OK] Активирую виртуальное окружение...
call venv\Scripts\activate.bat

echo.
echo ====================================
echo   ML API запущен!
echo   URL: http://localhost:5000
echo   
echo   Для остановки: Ctrl+C
echo ====================================
echo.

python api.py

pause


