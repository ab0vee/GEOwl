#!/bin/bash

# GEOwl - Запуск всех сервисов (Linux)
# Для остановки: Ctrl+C в каждом окне терминала

echo "===================================="
echo "  GEOwl - Запуск всех сервисов"
echo "===================================="
echo ""
echo "Запускаю Backend API и Frontend сервер..."
echo ""
echo "После запуска откройте в браузере:"
echo "  http://localhost:8000"
echo ""
echo "Backend API будет доступен на:"
echo "  http://localhost:5000"
echo ""
echo "Для остановки: Закройте оба окна терминала (Ctrl+C в каждом)"
echo "===================================="
echo ""

# Определяем команду для открытия нового терминала
if command -v gnome-terminal &> /dev/null; then
    TERMINAL_CMD="gnome-terminal --"
elif command -v xterm &> /dev/null; then
    TERMINAL_CMD="xterm -e"
elif command -v konsole &> /dev/null; then
    TERMINAL_CMD="konsole -e"
else
    echo "⚠️  Не найден терминал. Запускаю в фоне..."
    TERMINAL_CMD=""
fi

# Запускаем Backend API в отдельном терминале
if [ -n "$TERMINAL_CMD" ]; then
    $TERMINAL_CMD bash -c "cd backend/scripts && ./run_api.sh; exec bash" &
else
    cd backend/scripts && ./run_api.sh &
    cd ../..
fi

# Ждем немного, чтобы API успел запуститься
sleep 3

# Запускаем Frontend сервер в отдельном терминале
if [ -n "$TERMINAL_CMD" ]; then
    $TERMINAL_CMD bash -c "cd frontend && python3 -m http.server 8000; exec bash" &
else
    cd frontend && python3 -m http.server 8000 &
    cd ..
fi

echo ""
echo "✅ Оба сервера запущены!"
echo ""
echo "Откройте браузер: http://localhost:8000"
echo ""
echo "Нажмите Enter для выхода..."
read


