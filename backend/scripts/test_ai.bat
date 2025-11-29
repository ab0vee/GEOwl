@echo off
chcp 65001 >nul
cd /d "%~dp0\.."
echo ====================================
echo   GEOwl - Тест AI анализа
echo ====================================
echo.

if "%1"=="" (
    echo Использование: test_ai.bat ^<url^>
    echo.
    echo Пример:
    echo   test_ai.bat https://example.com
    echo   test_ai.bat python.org
    echo.
    pause
    exit /b 1
)

echo Тестирую AI анализ для: %1
echo.

python test_ai_only.py %1

echo.
pause

