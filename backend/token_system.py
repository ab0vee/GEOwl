"""
Система токенов и монетизации для GEOwl API
Управление токенами, кредитами и подписками
"""

import json
import os
import hashlib
import secrets
from datetime import datetime, timedelta
from typing import Dict, Optional, Tuple

# Путь к файлу базы данных
DB_PATH = 'data/users.json'

# Планы подписки
SUBSCRIPTION_PLANS = {
    'free': {
        'name': 'Бесплатный',
        'price': 0,
        'tokens_per_month': 10,
        'tokens_per_analysis': 1,
        'features': ['Базовый анализ', '10 анализов в месяц']
    },
    'basic': {
        'name': 'Базовый',
        'price': 299,  # рублей
        'tokens_per_month': 100,
        'tokens_per_analysis': 1,
        'features': ['Полный анализ', '100 анализов в месяц', 'Приоритетная поддержка']
    },
    'premium': {
        'name': 'Премиум',
        'price': 999,  # рублей
        'tokens_per_month': 500,
        'tokens_per_analysis': 1,
        'features': ['Полный анализ', '500 анализов в месяц', 'Приоритетная поддержка', 'API доступ']
    },
    'enterprise': {
        'name': 'Корпоративный',
        'price': 4999,  # рублей
        'tokens_per_month': 5000,
        'tokens_per_analysis': 1,
        'features': ['Полный анализ', '5000 анализов в месяц', '24/7 поддержка', 'API доступ', 'Кастомные интеграции']
    }
}


def init_database():
    """Инициализация базы данных пользователей"""
    if not os.path.exists('data'):
        os.makedirs('data')
    
    if not os.path.exists(DB_PATH):
        with open(DB_PATH, 'w', encoding='utf-8') as f:
            json.dump({'users': []}, f, ensure_ascii=False, indent=2)


def load_database() -> Dict:
    """Загрузка базы данных"""
    init_database()
    try:
        with open(DB_PATH, 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {'users': []}


def save_database(data: Dict):
    """Сохранение базы данных"""
    with open(DB_PATH, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def hash_password(password: str) -> str:
    """Хеширование пароля"""
    return hashlib.sha256(password.encode()).hexdigest()


def generate_api_key() -> str:
    """Генерация API ключа"""
    return f"geowl_{secrets.token_urlsafe(32)}"


def create_user(email: str, password: str, plan: str = 'free') -> Dict:
    """Создание нового пользователя"""
    db = load_database()
    
    # Проверка существования пользователя
    for user in db['users']:
        if user['email'] == email:
            return None
    
    # Создание пользователя
    user = {
        'id': secrets.token_urlsafe(16),
        'email': email,
        'password_hash': hash_password(password),
        'api_key': generate_api_key(),
        'subscription_plan': plan,
        'tokens': SUBSCRIPTION_PLANS[plan]['tokens_per_month'],
        'tokens_used_this_month': 0,
        'subscription_start': datetime.now().isoformat(),
        'subscription_end': (datetime.now() + timedelta(days=30)).isoformat(),
        'created_at': datetime.now().isoformat(),
        'last_login': None,
        'total_analyses': 0
    }
    
    db['users'].append(user)
    save_database(db)
    
    return {
        'id': user['id'],
        'email': user['email'],
        'api_key': user['api_key'],
        'subscription_plan': user['subscription_plan'],
        'tokens': user['tokens'],
        'tokens_used_this_month': user['tokens_used_this_month']
    }


def authenticate_user(email: str, password: str) -> Optional[Dict]:
    """Аутентификация пользователя"""
    db = load_database()
    password_hash = hash_password(password)
    
    for user in db['users']:
        if user['email'] == email and user['password_hash'] == password_hash:
            # Обновляем последний вход
            user['last_login'] = datetime.now().isoformat()
            save_database(db)
            
            return {
                'id': user['id'],
                'email': user['email'],
                'api_key': user['api_key'],
                'subscription_plan': user['subscription_plan'],
                'tokens': user['tokens'],
                'tokens_used_this_month': user['tokens_used_this_month'],
                'subscription_end': user['subscription_end']
            }
    
    return None


def get_user_by_api_key(api_key: str) -> Optional[Dict]:
    """Получение пользователя по API ключу"""
    db = load_database()
    
    for user in db['users']:
        if user['api_key'] == api_key:
            return user
    
    return None


def get_user_by_id(user_id: str) -> Optional[Dict]:
    """Получение пользователя по ID"""
    db = load_database()
    
    for user in db['users']:
        if user['id'] == user_id:
            return user
    
    return None


def check_tokens(user_id: str, tokens_needed: int = 1) -> Tuple[bool, Optional[str]]:
    """
    Проверка наличия токенов у пользователя
    Возвращает (success, error_message)
    """
    user = get_user_by_id(user_id)
    if not user:
        return False, "Пользователь не найден"
    
    # Проверяем подписку
    subscription_end = datetime.fromisoformat(user['subscription_end'])
    if datetime.now() > subscription_end:
        return False, "Подписка истекла. Пожалуйста, продлите подписку."
    
    # Проверяем лимит на месяц
    plan = SUBSCRIPTION_PLANS[user['subscription_plan']]
    monthly_limit = plan['tokens_per_month']
    
    if user['tokens_used_this_month'] >= monthly_limit:
        return False, f"Достигнут месячный лимит ({monthly_limit} анализов). Обновите план подписки."
    
    # Проверяем токены
    if user['tokens'] < tokens_needed:
        return False, f"Недостаточно токенов. Требуется: {tokens_needed}, доступно: {user['tokens']}"
    
    return True, None


def use_tokens(user_id: str, tokens: int = 1) -> bool:
    """Использование токенов пользователем"""
    db = load_database()
    
    for user in db['users']:
        if user['id'] == user_id:
            user['tokens'] -= tokens
            user['tokens_used_this_month'] += tokens
            user['total_analyses'] += 1
            save_database(db)
            return True
    
    return False


def add_tokens(user_id: str, tokens: int) -> bool:
    """Добавление токенов пользователю"""
    db = load_database()
    
    for user in db['users']:
        if user['id'] == user_id:
            user['tokens'] += tokens
            save_database(db)
            return True
    
    return False


def update_subscription(user_id: str, plan: str) -> bool:
    """Обновление плана подписки"""
    db = load_database()
    
    for user in db['users']:
        if user['id'] == user_id:
            old_plan = user['subscription_plan']
            user['subscription_plan'] = plan
            
            # Обновляем токены
            new_plan = SUBSCRIPTION_PLANS[plan]
            user['tokens'] = new_plan['tokens_per_month']
            user['tokens_used_this_month'] = 0  # Сбрасываем счетчик при смене плана
            
            # Обновляем дату окончания подписки
            user['subscription_start'] = datetime.now().isoformat()
            user['subscription_end'] = (datetime.now() + timedelta(days=30)).isoformat()
            
            save_database(db)
            return True
    
    return False


def reset_monthly_usage():
    """Сброс месячного использования для всех пользователей (вызывать раз в месяц)"""
    db = load_database()
    
    for user in db['users']:
        # Проверяем, нужно ли сбросить счетчик
        subscription_start = datetime.fromisoformat(user['subscription_start'])
        if datetime.now() - subscription_start >= timedelta(days=30):
            plan = SUBSCRIPTION_PLANS[user['subscription_plan']]
            user['tokens'] = plan['tokens_per_month']
            user['tokens_used_this_month'] = 0
            user['subscription_start'] = datetime.now().isoformat()
            user['subscription_end'] = (datetime.now() + timedelta(days=30)).isoformat()
    
    save_database(db)


def get_user_stats(user_id: str) -> Optional[Dict]:
    """Получение статистики пользователя"""
    user = get_user_by_id(user_id)
    if not user:
        return None
    
    plan = SUBSCRIPTION_PLANS[user['subscription_plan']]
    subscription_end = datetime.fromisoformat(user['subscription_end'])
    days_left = (subscription_end - datetime.now()).days
    
    return {
        'email': user['email'],
        'subscription_plan': user['subscription_plan'],
        'plan_name': plan['name'],
        'tokens': user['tokens'],
        'tokens_used_this_month': user['tokens_used_this_month'],
        'tokens_per_month': plan['tokens_per_month'],
        'subscription_end': user['subscription_end'],
        'days_left': max(0, days_left),
        'total_analyses': user['total_analyses'],
        'features': plan['features']
    }

