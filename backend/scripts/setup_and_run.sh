#!/bin/bash

# GEOwl ML - Установка и запуск (Linux версия)

cd "$(dirname "$0")/.."

echo "===================================="
echo "  GEOwl ML - Установка и запуск"
echo "===================================="
echo ""

# Проверка Python
if ! command -v python3 &> /dev/null; then
    echo "[X] Python3 не найден!"
    echo "    Установите Python 3.8 или выше"
    exit 1
fi

echo "[OK] Python найден: $(python3 --version)"
echo ""

# Создание виртуального окружения
if [ ! -d "venv" ]; then
    echo "[OK] Создаю виртуальное окружение..."
    python3 -m venv venv
    echo "[OK] Виртуальное окружение создано"
else
    echo "[OK] Виртуальное окружение уже существует"
fi

echo ""
echo "[OK] Активирую виртуальное окружение..."
source venv/bin/activate

echo ""
echo "[OK] Устанавливаю зависимости..."
pip install --upgrade pip
pip install -r requirements.txt

echo ""
echo "===================================="
echo "  Установка завершена!"
echo "===================================="
echo ""

# Проверка модели
if [ ! -f "models/geo_model.pkl" ]; then
    echo "[!] Модель не найдена!"
    echo ""
    echo "Хотите обучить модель сейчас? (y/n)"
    read -r answer
    if [ "$answer" = "y" ] || [ "$answer" = "Y" ]; then
        echo ""
        echo "[OK] Запускаю сбор данных..."
        python3 collect_data.py
        echo ""
        echo "[OK] Запускаю обучение модели..."
        python3 train_model.py
    else
        echo ""
        echo "Модель можно обучить позже:"
        echo "  python3 collect_data.py"
        echo "  python3 train_model.py"
    fi
else
    echo "[OK] Модель найдена: models/geo_model.pkl"
fi

echo ""
echo "===================================="
echo "  Запускаю API..."
echo "===================================="
echo ""

python3 api.py


