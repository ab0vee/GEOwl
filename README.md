# GEOwl - Generative Engine Optimization Analyzer

![GEOwl Logo](frontend/assets/owl.png)

## 🎯 Описание проекта

**GEOwl** (Generative Engine Optimization Analyzer) — это комплексная система для анализа и оптимизации веб-сайтов под требования генеративных AI-моделей (Large Language Models), таких как ChatGPT, Claude, Gemini, Perplexity и других.

### Что такое GEO (Generative Engine Optimization)?

**GEO** — это новая парадигма SEO, которая фокусируется на оптимизации контента для AI-поисковых систем и генеративных моделей. В отличие от традиционного SEO, ориентированного на поисковые системы (Google, Yandex), GEO оптимизирует контент для понимания и цитирования AI-моделями.

### Основные возможности

- ✅ **ML-анализ** — классификация сайтов с помощью обученной модели Random Forest
- ✅ **AI-анализ** — глубокий анализ через несколько AI-моделей (Llama 3.3, GPT, Qwen, Groq)
- ✅ **Детальные рекомендации** — пошаговые инструкции по улучшению GEO-оптимизации
- ✅ **Категорийные оценки** — анализ по 6 категориям оптимизации
- ✅ **Система токенов** — монетизация с планами подписки
- ✅ **Современный интерфейс** — React-приложение с интуитивным UX

---

## 🚀 Быстрый старт

### Linux

```bash
# Клонируйте репозиторий
git clone <repository-url>
cd GEOwl

# Установите права на выполнение
chmod +x start.sh start-react.sh backend/scripts/*.sh

# Запустите (React версия)
./start-react.sh
```

### Windows

```powershell
# Клонируйте репозиторий
git clone <repository-url>
cd GEOwl

# Запустите
.\start_all.bat
```

**Откроется:**
- Backend API: http://localhost:5000
- React Frontend: http://localhost:3000

---

## 📚 Документация

Подробная документация разделена на отдельные файлы:

- **[📖 Установка](docs/INSTALLATION.md)** — подробные инструкции по установке на Linux и Windows
- **[🏗️ Архитектура](docs/ARCHITECTURE.md)** — описание архитектуры системы, компонентов и потока данных
- **[🔬 Принципы работы](docs/HOW_IT_WORKS.md)** — как работает система: ML-анализ, AI-анализ, извлечение признаков
- **[🔌 API документация](docs/API.md)** — описание всех API endpoints с примерами
- **[💰 Монетизация](backend/MONETIZATION.md)** — система токенов и планов подписки
- **[🔧 Разработка](docs/DEVELOPMENT.md)** — руководство для разработчиков

---

## 🛠️ Технологический стек

### Backend
- Python 3.8+, Flask, scikit-learn, pandas, BeautifulSoup4, OpenAI (Groq)

### Frontend
- React 18, Vite

### ML/AI
- Random Forest (scikit-learn), Groq API (Llama, GPT, Qwen)

---

## 📋 Требования

- Python 3.8 или выше
- Node.js 16+ и npm (для React версии)
- 2 ГБ свободного места на диске
- API ключ Groq (для AI анализа) — [получить здесь](https://console.groq.com)

---

## 🎓 Использование

1. **Откройте веб-интерфейс** (http://localhost:3000)
2. **Введите URL сайта** для анализа
3. **Дождитесь результата** — система выполнит ML и AI анализ
4. **Изучите результаты** — общая оценка, категории, рекомендации, AI анализ

Подробнее см. [📖 Установка](docs/INSTALLATION.md) и [🔌 API документация](docs/API.md).

---

## 🤝 Контрибьюция

Приветствуются pull requests и issues! См. [🔧 Разработка](docs/DEVELOPMENT.md).

---

## 👥 Авторы

Команда Matrix (Воронежский институт МВД России)

---

**GEOwl** — оптимизируйте ваш контент для эры AI! 🦉
