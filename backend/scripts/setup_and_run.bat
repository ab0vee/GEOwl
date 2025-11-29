@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
cd /d "%~dp0\.."

echo ====================================
echo   GEOwl ML - Автоматическая установка
echo ====================================
echo.

REM Проверка Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [X] Python не найден!
    echo     Скачайте: https://www.python.org/downloads/
    pause
    exit /b 1
)
echo [OK] Python установлен

REM Создание необходимых папок
if not exist "models" mkdir models
if not exist "data" mkdir data

REM Создание виртуального окружения
if not exist "venv" (
    echo.
    echo [1/5] Создаю виртуальное окружение...
    python -m venv venv
    echo [OK] Виртуальное окружение создано
)

REM Активация виртуального окружения
echo.
echo [2/5] Активирую виртуальное окружение...
call venv\Scripts\activate.bat

REM Обновление pip
echo.
echo [3/5] Обновляю pip...
python -m pip install --upgrade pip --quiet

REM Установка зависимостей
echo.
echo [4/5] Устанавливаю библиотеки (это может занять 2-3 минуты)...
pip install -r requirements.txt

REM Проверка наличия модели
if not exist "models\geo_model.pkl" (
    echo.
    echo [5/5] Модель не найдена. Нужно обучить!
    echo.
    echo Выберите действие:
    echo   1 - Собрать данные и обучить модель (занимает ~10 минут)
    echo   2 - Пропустить (API не будет работать)
    echo.
    set /p choice="Ваш выбор (1 или 2): "
    
    if "!choice!"=="1" (
        echo.
        echo Собираю данные...
        python collect_data.py
        if errorlevel 1 (
            echo [X] Ошибка сбора данных!
            pause
            exit /b 1
        )
        
        echo.
        echo Обучаю модель...
        python train_model.py
        if errorlevel 1 (
            echo [X] Ошибка обучения!
            pause
            exit /b 1
        )
        echo [OK] Модель обучена!
    ) else (
        echo [!] Модель не обучена. Запустите позже:
        echo     cd backend
        echo     python collect_data.py
        echo     python train_model.py
    )
) else (
    echo.
    echo [5/5] Модель уже обучена
)

REM Запуск API
echo.
echo [6/6] Запускаю ML API сервер...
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

