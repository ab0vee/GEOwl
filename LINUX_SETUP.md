# Установка и запуск GEOwl на Linux

## Требования

- Python 3.8 или выше
- Node.js 16+ и npm (только для React версии)
- pip (менеджер пакетов Python)

## Быстрый старт

### 1. Сделайте скрипты исполняемыми

```bash
chmod +x start.sh start-react.sh
chmod +x backend/scripts/*.sh
```

### 2. Запуск (вариант 1: Vanilla JS Frontend)

```bash
./start.sh
```

Откроется:
- Backend API: http://localhost:5000
- Frontend: http://localhost:8000

### 3. Запуск (вариант 2: React Frontend)

```bash
./start-react.sh
```

Откроется:
- Backend API: http://localhost:5000
- React Frontend: http://localhost:3000

## Первая установка

Если проект запускается впервые:

```bash
cd backend/scripts
./setup_and_run.sh
```

Этот скрипт:
1. Создаст виртуальное окружение Python
2. Установит все зависимости
3. Предложит обучить модель (если её нет)
4. Запустит API

## Ручная установка

### Backend

```bash
cd backend

# Создать виртуальное окружение
python3 -m venv venv

# Активировать
source venv/bin/activate

# Установить зависимости
pip install -r requirements.txt

# Обучить модель (опционально)
python3 collect_data.py
python3 train_model.py

# Запустить API
python3 api.py
```

### Frontend (React)

```bash
cd frontend-react

# Установить зависимости
npm install

# Запустить dev сервер
npm run dev
```

## Остановка серверов

Нажмите `Ctrl+C` в каждом окне терминала, где запущен сервер.

## Поддерживаемые терминалы

Скрипты автоматически определяют доступный терминал:
- GNOME Terminal (`gnome-terminal`)
- XTerm (`xterm`)
- Konsole (`konsole`)

Если терминал не найден, серверы запустятся в фоне.

## Устранение проблем

### "Permission denied"
```bash
chmod +x start.sh start-react.sh backend/scripts/*.sh
```

### "Python3 не найден"
```bash
# Ubuntu/Debian
sudo apt install python3 python3-pip python3-venv

# Fedora
sudo dnf install python3 python3-pip

# Arch
sudo pacman -S python python-pip
```

### "npm не найден" (для React версии)
```bash
# Ubuntu/Debian
sudo apt install nodejs npm

# Fedora
sudo dnf install nodejs npm

# Arch
sudo pacman -S nodejs npm
```

### Порт уже занят
Измените порты в скриптах или остановите процесс:
```bash
# Найти процесс на порту 5000
lsof -i :5000

# Убить процесс
kill -9 <PID>
```

## Структура скриптов

- `start.sh` - запуск vanilla JS версии
- `start-react.sh` - запуск React версии
- `backend/scripts/run_api.sh` - запуск только API
- `backend/scripts/setup_and_run.sh` - установка и запуск


