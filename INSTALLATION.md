# Установка GEOwl

## 📋 Содержание

- [Требования](#требования)
- [Установка на Linux](#установка-на-linux)
- [Установка на Windows](#установка-на-windows)
- [Настройка Groq API](#настройка-groq-api)
- [Проверка установки](#проверка-установки)
- [Устранение проблем](#устранение-проблем)

---

## Требования

- **Python 3.8** или выше
- **Node.js 16+** и npm (только для React версии)
- **pip** (менеджер пакетов Python)
- **2 ГБ** свободного места на диске
- **API ключ Groq** (для AI анализа) — опционально

---

## Установка на Linux

### Быстрый старт

#### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd GEOwl
```

#### 2. Установка прав на выполнение

```bash
chmod +x start.sh start-react.sh
chmod +x backend/scripts/*.sh
```

#### 3. Вариант A: Vanilla JS Frontend

```bash
./start.sh
```

Откроется:
- Backend API: http://localhost:5000
- Frontend: http://localhost:8000

#### 4. Вариант B: React Frontend (рекомендуется)

```bash
./start-react.sh
```

Откроется:
- Backend API: http://localhost:5000
- React Frontend: http://localhost:3000

### Первая установка (автоматическая)

Если проект запускается впервые, используйте скрипт установки:

```bash
cd backend/scripts
./setup_and_run.sh
```

Этот скрипт автоматически:
1. Создаст виртуальное окружение Python
2. Установит все зависимости
3. Предложит обучить модель (если её нет)
4. Запустит API

### Ручная установка

#### Backend

```bash
cd backend

# Создать виртуальное окружение
python3 -m venv venv

# Активировать
source venv/bin/activate

# Установить зависимости
pip install -r requirements.txt

# Собрать датасет (опционально, если нужно переобучить модель)
python3 collect_data.py

# Обучить модель (если её еще нет)
python3 train_model.py

# Запустить API
python3 api.py
```

#### Frontend (React)

```bash
cd frontend-react

# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev
```

### Установка системных зависимостей

Если Python или Node.js отсутствуют:

#### Ubuntu/Debian

```bash
# Python
sudo apt update
sudo apt install python3 python3-pip python3-venv

# Node.js и npm
sudo apt install nodejs npm
```

#### Fedora

```bash
# Python
sudo dnf install python3 python3-pip

# Node.js и npm
sudo dnf install nodejs npm
```

#### Arch Linux

```bash
# Python
sudo pacman -S python python-pip

# Node.js и npm
sudo pacman -S nodejs npm
```

### Остановка серверов

Нажмите `Ctrl+C` в каждом окне терминала, где запущен сервер.

---

## Установка на Windows

### Быстрый старт

#### 1. Клонирование или скачивание проекта

```powershell
# Если используете Git
git clone <repository-url>
cd GEOwl
```

#### 2. Запуск автоматической установки

```powershell
# Для React версии
.\start_all.bat

# Или для React фронтенда отдельно
cd frontend-react
.\start_all.bat
```

### Ручная установка

#### Backend

```powershell
cd backend

# Создать виртуальное окружение
python -m venv venv

# Активировать (PowerShell)
.\venv\Scripts\Activate.ps1

# Если PowerShell блокирует выполнение, разрешите выполнение скриптов:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Или используйте Command Prompt (cmd):
# venv\Scripts\activate.bat

# Установить зависимости
pip install -r requirements.txt

# Собрать датасет (опционально)
python collect_data.py

# Обучить модель (если её нет)
python train_model.py

# Запустить API
python api.py
```

#### Frontend (React)

```powershell
cd frontend-react

# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev
```

### Установка Python на Windows

1. Скачайте Python с [python.org](https://www.python.org/downloads/)
2. При установке отметьте **"Add Python to PATH"**
3. Проверьте установку:

```powershell
python --version
pip --version
```

### Установка Node.js на Windows

1. Скачайте Node.js с [nodejs.org](https://nodejs.org/)
2. Установите, следуя инструкциям установщика
3. Проверьте установку:

```powershell
node --version
npm --version
```

---

## Настройка Groq API

Для работы AI анализа необходим API ключ Groq:

1. **Получите API ключ** на https://console.groq.com
2. Откройте `backend/ai_analyzer.py`
3. Замените значение `api_key` на строке 13:

```python
ai_client = OpenAI(
    base_url="https://api.groq.com/openai/v1",
    api_key="ВАШ_API_КЛЮЧ_ЗДЕСЬ",
)
```

**Примечание:** Без API ключа Groq система будет работать, но AI анализ будет недоступен. ML-анализ работает независимо.

---

## Проверка установки

### Проверка Backend

1. Запустите API: `python backend/api.py`
2. Откройте в браузере: http://localhost:5000/health
3. Должен вернуться JSON со статусом:

```json
{
  "status": "ok",
  "model_loaded": true,
  "features_count": 45,
  "timestamp": "..."
}
```

### Проверка Frontend

1. Запустите React dev-сервер: `cd frontend-react && npm run dev`
2. Откройте в браузере: http://localhost:3000
3. Должна открыться главная страница GEOwl

### Тестовый анализ

1. Введите URL в поле анализа (например, `https://example.com`)
2. Нажмите "Анализировать"
3. Дождитесь результата (может занять 30-60 секунд)

---

## Устранение проблем

### Linux

#### "Permission denied"

```bash
chmod +x start.sh start-react.sh backend/scripts/*.sh
```

#### "Python3 не найден"

См. раздел "Установка системных зависимостей" выше.

#### "npm не найден" (для React версии)

См. раздел "Установка системных зависимостей" выше.

#### Порт уже занят

Найдите процесс, занимающий порт:

```bash
# Для порта 5000
lsof -i :5000

# Убейте процесс
kill -9 <PID>
```

Или измените порты в скриптах (`api.py` для backend, `vite.config.js` для frontend).

#### Ошибка загрузки сайта

Если анализ не может загрузить сайт:
- Проверьте интернет-соединение
- Убедитесь, что URL доступен
- Некоторые сайты блокируют автоматические запросы

### Windows

#### Ошибка "Execution Policy"

Если PowerShell блокирует выполнение скриптов:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### Порт уже занят

Найдите процесс, занимающий порт:

```powershell
# Для порта 5000
netstat -ano | findstr :5000
```

Завершите процесс:

```powershell
taskkill /PID <PID> /F
```

#### Проблемы с кодировкой в консоли

Установите кодировку UTF-8:

```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

#### Ошибка "Модель не найдена"

Если при запуске API появляется ошибка о том, что модель не найдена:

```bash
cd backend
python train_model.py
```

Или используйте автоматический скрипт:

```bash
cd backend/scripts
./setup_and_run.sh
```

### Общие проблемы

#### Медленная работа AI анализа

- Проверьте скорость интернет-соединения
- Groq API может быть временно перегружен
- Попробуйте позже

#### Ошибки API Groq

- Проверьте правильность API ключа
- Проверьте лимиты использования на https://console.groq.com
- Убедитесь, что ключ активен

#### Проблемы с зависимостями

Убедитесь, что все зависимости установлены:

```bash
cd backend
pip install -r requirements.txt
```

Если проблемы сохраняются, попробуйте обновить pip:

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

---

## Дополнительные ресурсы

- [Архитектура системы](ARCHITECTURE.md)
- [Принципы работы](HOW_IT_WORKS.md)
- [API документация](API.md)
- [Руководство разработчика](DEVELOPMENT.md)

