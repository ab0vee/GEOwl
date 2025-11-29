# GEOwl React Frontend

React версия frontend для GEOwl - анализатора Generative Engine Optimization.

## Установка

```bash
npm install
```

## Запуск

### Разработка
```bash
npm run dev
```

Приложение будет доступно на `http://localhost:3000`

### Сборка для продакшена
```bash
npm run build
```

### Предпросмотр продакшен сборки
```bash
npm run preview
```

## Запуск вместе с Backend

Используйте скрипт `start_all.bat` в корне проекта `frontend-react`:

```bash
start_all.bat
```

Этот скрипт запустит:
- Backend API на `http://localhost:5000`
- React dev сервер на `http://localhost:3000`

## Структура проекта

```
frontend-react/
├── src/
│   ├── components/      # React компоненты
│   │   ├── Navbar.jsx
│   │   ├── Hero.jsx
│   │   ├── Analyzer.jsx
│   │   ├── Loading.jsx
│   │   ├── Error.jsx
│   │   ├── Results.jsx
│   │   ├── OverallScore.jsx
│   │   ├── AIModels.jsx
│   │   ├── Categories.jsx
│   │   ├── Recommendations.jsx
│   │   └── Footer.jsx
│   ├── hooks/          # React хуки
│   │   └── useAnalysis.js
│   ├── utils/           # Утилиты
│   │   ├── api.js       # API вызовы
│   │   └── helpers.js   # Вспомогательные функции
│   ├── assets/          # Статические файлы
│   │   └── owl.png
│   ├── App.jsx          # Главный компонент
│   ├── main.jsx         # Точка входа
│   └── index.css        # Стили
├── index.html
├── package.json
├── vite.config.js
└── start_all.bat
```

## Зависимости

- **React 18.2.0** - UI библиотека
- **Vite 5.0.8** - Сборщик и dev сервер
- **@vitejs/plugin-react** - Плагин React для Vite

## Особенности

- ✅ Полная миграция с vanilla JavaScript на React
- ✅ Сохранена вся функциональность оригинального frontend
- ✅ Компонентная архитектура
- ✅ Хуки для управления состоянием
- ✅ Все стили и анимации сохранены
- ✅ API интеграция без изменений

