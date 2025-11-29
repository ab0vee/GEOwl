#!/bin/bash

# GEOwl - Запуск всех сервисов с React (Linux)
# Для остановки: Ctrl+C в каждом окне терминала

echo "===================================="
echo "  GEOwl - Запуск всех сервисов (React)"
echo "===================================="
echo ""
echo "Запускаю Backend API и React Frontend..."
echo ""
echo "После запуска откройте в браузере:"
echo "  http://localhost:3000"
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

# Проверяем наличие node_modules
if [ ! -d "frontend-react/node_modules" ]; then
    echo "⚠️  Устанавливаю зависимости npm..."
    cd frontend-react
    npm install
    cd ..
fi

# Запускаем React dev сервер в отдельном терминале
if [ -n "$TERMINAL_CMD" ]; then
    $TERMINAL_CMD bash -c "cd frontend-react && npm run dev; exec bash" &
else
    cd frontend-react && npm run dev &
    cd ..
fi

echo ""
echo "✅ Оба сервера запущены!"
echo ""
echo "Откройте браузер: http://localhost:3000"
echo ""
echo "Нажмите Enter для выхода..."
read


