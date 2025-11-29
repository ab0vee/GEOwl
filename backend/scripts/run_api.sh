#!/bin/bash

# GEOwl ML - Запуск API (без обучения) - Linux версия

cd "$(dirname "$0")/.."

echo "===================================="
echo "  GEOwl ML - Запуск API (без обучения)"
echo "===================================="
echo ""

# Проверка наличия модели
if [ ! -f "models/geo_model.pkl" ]; then
    echo "[X] Модель не найдена!"
    echo ""
    echo "Для обучения модели запустите:"
    echo "  python3 collect_data.py"
    echo "  python3 train_model.py"
    echo ""
    read -p "Нажмите Enter для выхода..."
    exit 1
fi

echo "[OK] Модель найдена: models/geo_model.pkl"
echo ""

# Активация виртуального окружения
if [ ! -d "venv" ]; then
    echo "[X] Виртуальное окружение не найдено!"
    echo "    Запустите: scripts/setup_and_run.sh"
    read -p "Нажмите Enter для выхода..."
    exit 1
fi

echo "[OK] Активирую виртуальное окружение..."
source venv/bin/activate

echo ""
echo "===================================="
echo "  ML API запущен!"
echo "  URL: http://localhost:5000"
echo ""
echo "  Для остановки: Ctrl+C"
echo "===================================="
echo ""

python3 api.py

read -p "Нажмите Enter для выхода..."


