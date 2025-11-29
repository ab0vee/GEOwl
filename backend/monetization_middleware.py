"""
Middleware для проверки токенов и лимитов в API запросах
"""

from functools import wraps
from flask import request, jsonify
from token_system import get_user_by_api_key, check_tokens, use_tokens, get_user_stats


def require_auth(f):
    """Декоратор для проверки аутентификации"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Получаем API ключ из заголовка или параметра
        api_key = request.headers.get('X-API-Key') or request.args.get('api_key')
        
        if not api_key:
            return jsonify({
                'error': 'authentication_required',
                'message': 'API ключ не предоставлен. Добавьте заголовок X-API-Key или параметр api_key.'
            }), 401
        
        # Проверяем пользователя
        user = get_user_by_api_key(api_key)
        if not user:
            return jsonify({
                'error': 'invalid_api_key',
                'message': 'Неверный API ключ.'
            }), 401
        
        # Добавляем пользователя в контекст запроса
        request.current_user = user
        
        return f(*args, **kwargs)
    
    return decorated_function


def require_tokens(tokens_needed: int = 1):
    """Декоратор для проверки и использования токенов"""
    def decorator(f):
        @wraps(f)
        @require_auth
        def decorated_function(*args, **kwargs):
            user = request.current_user
            
            # Проверяем токены
            success, error_message = check_tokens(user['id'], tokens_needed)
            if not success:
                return jsonify({
                    'error': 'insufficient_tokens',
                    'message': error_message,
                    'user_stats': get_user_stats(user['id'])
                }), 403
            
            # Используем токены
            use_tokens(user['id'], tokens_needed)
            
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator

