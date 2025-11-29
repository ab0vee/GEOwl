# API Документация GEOwl

## 📋 Содержание

- [Базовый URL](#базовый-url)
- [Аутентификация](#аутентификация)
- [Endpoints](#endpoints)
- [Формат ответов](#формат-ответов)
- [Обработка ошибок](#обработка-ошибок)
- [Примеры использования](#примеры-использования)

---

## Базовый URL

```
http://localhost:5000
```

В продакшене замените на ваш домен.

---

## Аутентификация

Большинство endpoints требуют API ключ в заголовке:

```
X-API-Key: your_api_key_here
```

Или в параметре запроса:

```
?api_key=your_api_key_here
```

### Получение API ключа

1. Зарегистрируйтесь через `POST /api/auth/register`
2. Или войдите через `POST /api/auth/login`
3. API ключ вернется в ответе и должен быть сохранен на клиенте

---

## Endpoints

### 1. Проверка состояния

```
GET /health
```

**Аутентификация**: Не требуется

**Описание**: Проверка работоспособности API и загрузки модели

**Ответ**:
```json
{
  "status": "ok",
  "model_loaded": true,
  "features_count": 45,
  "timestamp": "2025-01-01T12:00:00"
}
```

**Поля ответа**:
- `status` — статус API ("ok" или "error")
- `model_loaded` — загружена ли ML модель
- `features_count` — количество признаков модели
- `timestamp` — время ответа (ISO 8601)

---

### 2. Полный анализ (ML + AI)

```
POST /api/ml-analyze
```

**Аутентификация**: Требуется (API ключ)

**Токены**: Да (1 токен)

**Описание**: Выполняет полный анализ сайта: ML предсказание + AI анализ + рекомендации

**Тело запроса**:
```json
{
  "url": "https://example.com"
}
```

**Параметры**:
- `url` (string, обязательный) — URL сайта для анализа

**Ответ**:
```json
{
  "prediction": 1,
  "probability": {
    "bad": 0.2,
    "good": 0.8
  },
  "score": 80.0,
  "confidence": 80.0,
  "recommendations": [
    "Увеличьте глубину контента (сейчас 500 слов) → LLM предпочитают развернутые ответы минимум 800-1500 слов",
    "Внедрите Schema.org разметку (Article, BlogPosting, FAQPage) → LLM используют структурированные данные"
  ],
  "recommendations_detailed": [
    {
      "priority": "high",
      "text": "Увеличьте глубину контента..."
    },
    {
      "priority": "medium",
      "text": "Добавьте OpenGraph теги..."
    }
  ],
  "categories": {
    "schema": {
      "name": "Структурированные данные (Schema.org)",
      "icon": "📋",
      "score": 75,
      "status": "good",
      "description": "Schema.org, OpenGraph, Rich Snippets",
      "details": [
        {
          "name": "Schema.org разметка",
          "percent": 100,
          "status": "excellent",
          "tip": "Отлично!"
        }
      ]
    },
    "html": {
      "name": "HTML-разметка и семантика",
      "icon": "🏗️",
      "score": 65,
      "status": "good",
      "description": "Семантические теги, заголовки, структура",
      "details": [...]
    },
    "content": {
      "name": "Качество и глубина контента",
      "icon": "📝",
      "score": 50,
      "status": "medium",
      "description": "Объем текста, развернутость, FAQ",
      "details": [...]
    },
    "media": {
      "name": "Мультимедиа и доступность",
      "icon": "🖼️",
      "score": 80,
      "status": "excellent",
      "description": "Alt-тексты, изображения, видео",
      "details": [...]
    },
    "navigation": {
      "name": "Навигация и внутренние ссылки",
      "icon": "🔗",
      "score": 70,
      "status": "good",
      "description": "Внутренняя перелинковка, breadcrumbs",
      "details": [...]
    },
    "seo": {
      "name": "SEO-основы",
      "icon": "🎯",
      "score": 85,
      "status": "excellent",
      "description": "Title, description, canonical, OG-теги",
      "details": [...]
    }
  },
  "ai_analysis": {
    "models": [
      {
        "display_name": "Llama 3.3",
        "model": "llama-3.3-70b-versatile",
        "overall_score": 85,
        "structured_data": {
          "score": 0.9,
          "details": "Обнаружена JSON-LD разметка"
        },
        "semantic_html": {
          "score": 0.8,
          "details": "Используются семантические теги"
        },
        ...
      }
    ],
    "count": 4
  },
  "features": {
    "word_count": 1200,
    "has_deep_content": true,
    "has_schema": true,
    "has_semantic_html": true,
    "structured_headings": true
  },
  "analyzed_at": "2025-01-01T12:00:00"
}
```

**Поля ответа**:
- `prediction` (int) — предсказание модели (0 = плохо, 1 = хорошо)
- `probability` (object) — вероятности классов
- `score` (float) — оценка 0-100%
- `confidence` (float) — уверенность модели 0-100%
- `recommendations` (array) — список рекомендаций (текст)
- `recommendations_detailed` (array) — рекомендации с приоритетами
- `categories` (object) — оценки по 6 категориям
- `ai_analysis` (object) — результаты AI анализа (может быть null)
- `features` (object) — ключевые признаки
- `analyzed_at` (string) — время анализа (ISO 8601)

**Время выполнения**: 10-60 секунд (зависит от скорости загрузки сайта и AI анализа)

**Ошибки**:
- `400` — неверный запрос (отсутствует URL)
- `401` — требуется аутентификация
- `403` — недостаточно токенов
- `404` — не удалось загрузить сайт
- `500` — ошибка сервера (модель не загружена, ошибка анализа)

---

### 3. Только AI анализ

```
POST /api/ai-analyze
```

**Аутентификация**: Требуется (API ключ)

**Токены**: Да (1 токен)

**Описание**: Выполняет только AI анализ (без ML модели)

**Тело запроса**:
```json
{
  "url": "https://example.com"
}
```

**Ответ**:
```json
{
  "ai_analysis": {
    "models": [
      {
        "display_name": "Llama 3.3",
        "model": "llama-3.3-70b-versatile",
        "overall_score": 85,
        "structured_data": {...},
        "semantic_html": {...},
        ...
      }
    ],
    "count": 4
  },
  "analyzed_at": "2025-01-01T12:00:00",
  "url": "https://example.com"
}
```

**Время выполнения**: 10-30 секунд (только AI анализ)

---

### 4. Список признаков модели

```
GET /api/features
```

**Аутентификация**: Не требуется

**Описание**: Возвращает список всех признаков, используемых ML моделью

**Ответ**:
```json
{
  "features": [
    "word_count",
    "char_count",
    "avg_word_length",
    "has_deep_content",
    "paragraph_count",
    ...
  ],
  "count": 45
}
```

**Использование**: Полезно для понимания, какие признаки анализирует модель

---

### 5. Регистрация

```
POST /api/auth/register
```

**Аутентификация**: Не требуется

**Описание**: Регистрация нового пользователя

**Тело запроса**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "plan": "free"
}
```

**Параметры**:
- `email` (string, обязательный) — email пользователя
- `password` (string, обязательный) — пароль
- `plan` (string, опциональный) — план подписки ("free", "basic", "premium", "enterprise"). По умолчанию "free"

**Ответ**:
```json
{
  "success": true,
  "message": "Пользователь успешно зарегистрирован",
  "user": {
    "id": "abc123",
    "email": "user@example.com",
    "api_key": "geowl_xyz789...",
    "subscription_plan": "free",
    "tokens": 10,
    "tokens_used_this_month": 0
  }
}
```

**Ошибки**:
- `400` — отсутствуют обязательные поля
- `409` — пользователь с таким email уже существует

---

### 6. Вход

```
POST /api/auth/login
```

**Аутентификация**: Не требуется

**Описание**: Вход существующего пользователя

**Тело запроса**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Ответ**: Аналогичен регистрации

**Ошибки**:
- `400` — отсутствуют обязательные поля
- `401` — неверный email или пароль

---

### 7. Статистика пользователя

```
GET /api/auth/stats
```

**Аутентификация**: Требуется (API ключ)

**Описание**: Получение статистики текущего пользователя

**Ответ**:
```json
{
  "success": true,
  "stats": {
    "email": "user@example.com",
    "subscription_plan": "free",
    "plan_name": "Бесплатный",
    "tokens": 8,
    "tokens_used_this_month": 2,
    "tokens_per_month": 10,
    "subscription_end": "2025-02-01T00:00:00",
    "days_left": 15,
    "total_analyses": 2,
    "features": [
      "Базовый анализ",
      "10 анализов в месяц"
    ]
  }
}
```

**Поля ответа**:
- `tokens` — доступные токены
- `tokens_used_this_month` — использовано токенов в этом месяце
- `tokens_per_month` — лимит токенов по плану
- `days_left` — дней до окончания подписки
- `total_analyses` — всего выполнено анализов

---

### 8. Список планов подписки

```
GET /api/subscription/plans
```

**Аутентификация**: Не требуется

**Описание**: Возвращает список всех доступных планов подписки

**Ответ**:
```json
{
  "success": true,
  "plans": {
    "free": {
      "name": "Бесплатный",
      "price": 0,
      "tokens_per_month": 10,
      "tokens_per_analysis": 1,
      "features": [
        "Базовый анализ",
        "10 анализов в месяц"
      ]
    },
    "basic": {
      "name": "Базовый",
      "price": 299,
      "tokens_per_month": 100,
      "tokens_per_analysis": 1,
      "features": [
        "Полный анализ",
        "100 анализов в месяц",
        "Приоритетная поддержка"
      ]
    },
    "premium": {
      "name": "Премиум",
      "price": 999,
      "tokens_per_month": 500,
      "tokens_per_analysis": 1,
      "features": [
        "Полный анализ",
        "500 анализов в месяц",
        "Приоритетная поддержка",
        "API доступ"
      ]
    },
    "enterprise": {
      "name": "Корпоративный",
      "price": 4999,
      "tokens_per_month": 5000,
      "tokens_per_analysis": 1,
      "features": [
        "Полный анализ",
        "5000 анализов в месяц",
        "24/7 поддержка",
        "API доступ",
        "Кастомные интеграции"
      ]
    }
  }
}
```

---

### 9. Обновление подписки

```
POST /api/subscription/upgrade
```

**Аутентификация**: Требуется (API ключ)

**Описание**: Обновление плана подписки пользователя

**Тело запроса**:
```json
{
  "plan": "premium"
}
```

**Параметры**:
- `plan` (string, обязательный) — новый план ("free", "basic", "premium", "enterprise")

**Ответ**:
```json
{
  "success": true,
  "message": "Подписка обновлена на план \"Премиум\"",
  "stats": {
    ...
  }
}
```

**Примечание**: В текущей реализации обновление плана происходит без проверки платежа (для демо). В продакшене здесь должна быть интеграция с платежной системой.

**Ошибки**:
- `400` — план не указан или неверный
- `500` — ошибка обновления подписки

---

### 10. Добавление токенов

```
POST /api/tokens/add
```

**Аутентификация**: Требуется (API ключ)

**Описание**: Добавление токенов пользователю (обычно для админов или платежных систем)

**Тело запроса**:
```json
{
  "tokens": 100
}
```

**Параметры**:
- `tokens` (int, обязательный) — количество токенов для добавления

**Ответ**:
```json
{
  "success": true,
  "message": "Добавлено 100 токенов",
  "stats": {
    ...
  }
}
```

**Примечание**: В продакшене этот endpoint должен быть защищен (только для админов или после успешной оплаты).

---

## Формат ответов

### Успешный ответ

Все успешные ответы возвращают статус `200 OK` и JSON объект с данными.

### Ответ с ошибкой

Все ошибки возвращают соответствующий HTTP статус и JSON объект:

```json
{
  "error": "error_code",
  "message": "Человекочитаемое сообщение об ошибке"
}
```

---

## Обработка ошибок

### Коды ошибок

| Код | Описание | HTTP статус |
|-----|----------|-------------|
| `authentication_required` | Требуется API ключ | 401 |
| `invalid_api_key` | Неверный API ключ | 401 |
| `insufficient_tokens` | Недостаточно токенов | 403 |
| `site_not_found` | Не удалось загрузить сайт | 404 |
| `feature_extraction_failed` | Ошибка извлечения признаков | 500 |
| `prediction_failed` | Ошибка предсказания модели | 500 |
| `ai_analysis_failed` | Ошибка AI анализа | 500 |
| `model_not_loaded` | Модель не загружена | 500 |
| `missing_fields` | Отсутствуют обязательные поля | 400 |
| `user_exists` | Пользователь уже существует | 409 |
| `invalid_credentials` | Неверный email или пароль | 401 |
| `invalid_plan` | Неверный план подписки | 400 |

### Примеры ошибок

**Недостаточно токенов**:
```json
{
  "error": "insufficient_tokens",
  "message": "Достигнут месячный лимит (10 анализов). Обновите план подписки.",
  "user_stats": {
    "tokens": 0,
    "tokens_used_this_month": 10,
    ...
  }
}
```

**Сайт не найден**:
```json
{
  "error": "site_not_found",
  "message": "Не удалось загрузить сайт. Возможные причины: сайт недоступен, блокирует запросы, требует JavaScript или слишком большой."
}
```

---

## Примеры использования

### cURL

**Регистрация**:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "plan": "free"
  }'
```

**Анализ сайта**:
```bash
curl -X POST http://localhost:5000/api/ml-analyze \
  -H "X-API-Key: your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com"
  }'
```

### Python

```python
import requests

BASE_URL = "http://localhost:5000"
API_KEY = "your_api_key_here"

# Регистрация
response = requests.post(
    f"{BASE_URL}/api/auth/register",
    json={
        "email": "user@example.com",
        "password": "password123",
        "plan": "free"
    }
)
user_data = response.json()
api_key = user_data["user"]["api_key"]

# Анализ сайта
response = requests.post(
    f"{BASE_URL}/api/ml-analyze",
    headers={"X-API-Key": api_key},
    json={"url": "https://example.com"}
)
result = response.json()
print(f"Оценка: {result['score']}%")
```

### JavaScript (fetch)

```javascript
const BASE_URL = "http://localhost:5000";
const API_KEY = "your_api_key_here";

// Регистрация
const registerResponse = await fetch(`${BASE_URL}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "user@example.com",
    password: "password123",
    plan: "free"
  })
});
const userData = await registerResponse.json();
const apiKey = userData.user.api_key;

// Анализ сайта
const analyzeResponse = await fetch(`${BASE_URL}/api/ml-analyze`, {
  method: "POST",
  headers: {
    "X-API-Key": apiKey,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ url: "https://example.com" })
});
const result = await analyzeResponse.json();
console.log(`Оценка: ${result.score}%`);
```

### React (в компоненте)

```jsx
import { useState } from 'react';

function Analyzer() {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    try {
      const apiKey = localStorage.getItem('api_key');
      const response = await fetch('http://localhost:5000/api/ml-analyze', {
        method: 'POST',
        headers: {
          'X-API-Key': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url })
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Ошибка:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input 
        value={url} 
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Введите URL"
      />
      <button onClick={analyze} disabled={loading}>
        {loading ? 'Анализ...' : 'Анализировать'}
      </button>
      {result && <div>Оценка: {result.score}%</div>}
    </div>
  );
}
```

---

## Дополнительные ресурсы

- [Установка](INSTALLATION.md)
- [Архитектура](ARCHITECTURE.md)
- [Принципы работы](HOW_IT_WORKS.md)
- [Монетизация](../backend/MONETIZATION.md)

