"""
GEOwl ML - REST API для ML классификатора
Generative Engine Optimization (GEO) - оптимизация для LLM/AI

GEO = оптимизация контента для генеративных AI (ChatGPT, Claude, Gemini и др.)
Автор: AI Assistant
Дата: 2025-11-27
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import requests
from bs4 import BeautifulSoup
import re
import os
import json
import time
from datetime import datetime
from ai_analyzer import ai_analyze_site
from token_system import (
    create_user, authenticate_user, get_user_by_api_key, get_user_stats,
    SUBSCRIPTION_PLANS, update_subscription, add_tokens, reset_monthly_usage
)
from monetization_middleware import require_auth, require_tokens

app = Flask(__name__)
CORS(app)  # Разрешаем CORS для всех доменов

# ===== ЗАГРУЗКА МОДЕЛИ ПРИ СТАРТЕ =====
print("🔄 Загружаю ML модель...")

try:
    model = joblib.load('models/geo_model.pkl')
    feature_names = joblib.load('models/feature_names.pkl')
    print(f"✅ Модель загружена: {len(feature_names)} признаков")
except FileNotFoundError:
    print("❌ Модель не найдена!")
    print("💡 Сначала запустите: python train_model.py")
    model = None
    feature_names = None


def fetch_site(url):
    """Загрузка сайта с гибкой системой подключения и обработкой различных типов ответов"""
    
    # Стратегия 1: Полный набор заголовков современного браузера
    headers_strategy_1 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
        'Accept-Language': 'en-US,en;q=0.9,ru;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Cache-Control': 'max-age=0',
        'DNT': '1',
        'sec-ch-ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"Windows"'
    }
    
    # Стратегия 2: Упрощенные заголовки (для сайтов, которые блокируют сложные)
    headers_strategy_2 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive'
    }
    
    # Стратегия 3: Googlebot (некоторые сайты разрешают ботов поисковых систем)
    headers_strategy_3 = {
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate'
    }
    
    # Стратегия 4: Firefox (альтернативный браузер)
    headers_strategy_4 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
    }
    
    # Стратегия 5: Минимальные заголовки (curl-like)
    headers_strategy_5 = {
        'User-Agent': 'curl/7.68.0',
        'Accept': '*/*'
    }
    
    # Стратегия 6: Для arxiv.org и научных сайтов (более консервативные заголовки)
    headers_strategy_6 = {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
        'Referer': 'https://www.google.com/'
    }
    
    strategies = [
        ('Полные заголовки браузера', headers_strategy_1, 30),
        ('Упрощенные заголовки', headers_strategy_2, 30),
        ('Googlebot', headers_strategy_3, 30),
        ('Firefox', headers_strategy_4, 30),
        ('Минимальные заголовки', headers_strategy_5, 45),
        ('Научные сайты', headers_strategy_6, 45)
    ]
    
    # Пробуем разные стратегии
    for strategy_index, (strategy_name, headers, timeout_sec) in enumerate(strategies):
        try:
            # Задержка между попытками (кроме первой)
            if strategy_index > 0:
                delay = min(2 * strategy_index, 5)  # 2, 4, 5, 5, 5 секунд
                print(f"    ⏳ Задержка {delay} сек перед следующей попыткой...")
                time.sleep(delay)
            
            print(f"    🔄 Стратегия: {strategy_name}")
            
            # Создаем сессию для сохранения cookies
            session = requests.Session()
            session.headers.update(headers)
            
            # Используем stream=True для больших файлов
            # allow_redirects=True позволяет requests автоматически обрабатывать редиректы
            # Увеличиваем timeout для некоторых стратегий
            response = session.get(url, timeout=timeout_sec, allow_redirects=True, stream=True, verify=True)
        
            # Проверяем статус ответа
            print(f"       📡 Статус: {response.status_code}")
            print(f"       🔗 Финальный URL: {response.url}")
            
            if not response.ok:
                print(f"       ❌ HTTP ошибка: {response.status_code} - {response.reason}")
                session.close()
                continue  # Пробуем следующую стратегию
        
            # Проверяем размер контента
            content_length = response.headers.get('Content-Length')
            if content_length:
                try:
                    size_mb = int(content_length) / 1_000_000
                    print(f"       📏 Размер: {size_mb:.1f} МБ")
                    if int(content_length) > 10_000_000:  # 10 МБ
                        print(f"       ⚠️ Слишком большой ({size_mb:.1f} МБ)")
                        session.close()
                        continue
                except (ValueError, TypeError):
                    pass
            
            # Загружаем контент по частям
            html = ''
            max_size = 10_000_000  # 10 МБ лимит
            try:
                for chunk in response.iter_content(chunk_size=8192, decode_unicode=False):
                    if chunk:
                        # Декодируем вручную для лучшей обработки кодировок
                        try:
                            html += chunk.decode('utf-8')
                        except UnicodeDecodeError:
                            try:
                                html += chunk.decode('windows-1251')
                            except UnicodeDecodeError:
                                html += chunk.decode('utf-8', errors='ignore')
                        
                        if len(html) > max_size:
                            print(f"       ⚠️ Достигнут лимит (10 МБ)")
                            break
            finally:
                # НЕ закрываем session здесь, так как он может понадобиться для следующей стратегии
                pass
            
            # Закрываем сессию после загрузки контента
            session.close()
            
            if not html or len(html) < 100:
                print(f"       ⚠️ Контент пустой или слишком мал ({len(html)} символов)")
                continue  # Пробуем следующую стратегию
            
            # Проверяем, не является ли это страницей с требованием авторизации
            auth_keywords = ['sign in', 'log in', 'login', 'register', 'sign up', 'join', 
                           'войти', 'вход', 'регистрация', 'авторизация', 'captcha',
                           'cloudflare', 'access denied', 'blocked', 'forbidden']
            html_lower = html.lower()
            auth_score = sum(1 for keyword in auth_keywords if keyword in html_lower)
            
            # Если слишком много ключевых слов авторизации, возможно это страница входа
            if auth_score > 3 and len(html) < 50000:
                print(f"       ⚠️ Возможно страница авторизации (найдено {auth_score} ключевых слов)")
                # Но все равно возвращаем, так как это валидный HTML для анализа
            
            # Проверяем наличие реального контента (быстрая проверка без полного парсинга)
            # Используем простой подсчет слов в HTML
            import re
            text_content = re.sub(r'<[^>]+>', '', html)  # Удаляем теги
            word_count = len(text_content.split())
            
            if word_count < 50:
                print(f"       ⚠️ Мало текста ({word_count} слов), возможно требует JavaScript")
                # Но все равно возвращаем для анализа
            
            print(f"       ✅ Загружено: {len(html):,} символов, {word_count} слов")
            return html
            
        except requests.Timeout:
            print(f"       ⏱️ Таймаут (>{timeout_sec} сек)")
            try:
                session.close()
            except:
                pass
            continue  # Пробуем следующую стратегию
        except requests.exceptions.SSLError as e:
            print(f"       🔒 SSL ошибка: {str(e)[:100]}")
            try:
                session.close()
            except:
                pass
            # Пробуем без проверки SSL
            try:
                print(f"       🔄 Пробую без SSL проверки...")
                ssl_session = requests.Session()
                ssl_session.headers.update(headers)
                ssl_response = ssl_session.get(url, timeout=30, allow_redirects=True, stream=True, verify=False)
                if ssl_response.ok:
                    html = ssl_response.text[:10_000_000] if len(ssl_response.text) <= 10_000_000 else ssl_response.text[:10_000_000]
                    if len(html) > 100:
                        print(f"       ✅ Загружено без SSL: {len(html):,} символов")
                        ssl_session.close()
                        return html
                ssl_session.close()
            except Exception as ssl_err:
                print(f"       ❌ SSL fallback тоже не сработал: {str(ssl_err)[:100]}")
            continue
        except requests.exceptions.ConnectionError as e:
            error_str = str(e)
            # Проверяем, является ли это ConnectionResetError
            if 'ConnectionResetError' in error_str or '10054' in error_str or 'принудительно разорвал' in error_str:
                print(f"       🔌 Соединение разорвано сервером (ConnectionResetError)")
                print(f"       💡 Возможные причины: защита от ботов, rate limiting, или временная недоступность")
            else:
                print(f"       🔌 Ошибка подключения: {error_str[:100]}")
            try:
                session.close()
            except:
                pass
            # Для ConnectionResetError пробуем с большей задержкой
            if 'ConnectionResetError' in error_str or '10054' in error_str:
                if strategy_index < len(strategies) - 1:
                    print(f"       ⏳ Увеличиваю задержку перед следующей попыткой...")
                    time.sleep(3)
            continue
        except (ConnectionResetError, OSError) as e:
            # Прямая обработка ConnectionResetError
            print(f"       🔌 Соединение разорвано: {type(e).__name__}")
            print(f"       💡 Сервер принудительно закрыл соединение")
            try:
                session.close()
            except:
                pass
            if strategy_index < len(strategies) - 1:
                print(f"       ⏳ Увеличиваю задержку перед следующей попыткой...")
                time.sleep(3)
            continue
        except requests.exceptions.TooManyRedirects:
            print(f"       🔄 Слишком много редиректов")
            try:
                session.close()
            except:
                pass
            continue
        except requests.exceptions.RequestException as e:
            print(f"       ❌ Ошибка запроса: {type(e).__name__}: {str(e)[:100]}")
            try:
                session.close()
            except:
                pass
            continue
        except Exception as e:
            print(f"       ❌ Неожиданная ошибка: {type(e).__name__}: {str(e)[:100]}")
            try:
                session.close()
            except:
                pass
            continue
    
    # Если все стратегии не сработали
    print(f"    ❌ Все стратегии не сработали для {url}")
    return None


def extract_features(html, text):
    """Извлечение признаков для GEO (Generative Engine Optimization)"""
    if not html:
        return None
    
    try:
        soup = BeautifulSoup(html, 'html.parser')
        words = text.split() if text else []
        
        # Удаляем скрипты и стили
        for script in soup(['script', 'style']):
            script.decompose()
        clean_text = soup.get_text()
        
        features = {
            # КАЧЕСТВО КОНТЕНТА (для LLM)
            'word_count': len(words),
            'char_count': len(text or ''),
            'avg_word_length': sum(len(w) for w in words) / len(words) if words else 0,
            'has_deep_content': len(words) > 800,
            'paragraph_count': len(soup.find_all('p')),
            'avg_paragraph_length': len(words) / max(len(soup.find_all('p')), 1),
            
            # СТРУКТУРА (семантика для LLM)
            'has_h1': len(soup.find_all('h1')) > 0,
            'h1_count': len(soup.find_all('h1')),
            'h2_count': len(soup.find_all('h2')),
            'h3_count': len(soup.find_all('h3')),
            'heading_ratio': (len(soup.find_all(['h1', 'h2', 'h3'])) / len(words) * 100) if words else 0,
            'has_semantic_html': bool(soup.find(['article', 'section', 'nav', 'aside', 'header', 'footer'])),
            'has_article_tag': bool(soup.find('article')),
            'has_main_tag': bool(soup.find('main')),
            
            # СТРУКТУРИРОВАННЫЕ ДАННЫЕ (критично для LLM!)
            'has_schema': 'schema.org' in html.lower() or 'application/ld+json' in html.lower(),
            'has_json_ld': bool(soup.find('script', type='application/ld+json')),
            'has_article_schema': 'Article' in html or 'BlogPosting' in html,
            'has_faq_schema': 'FAQPage' in html or 'Question' in html,
            'has_howto_schema': 'HowTo' in html,
            'has_breadcrumb_schema': 'BreadcrumbList' in html,
            
            # META ДАННЫЕ (для понимания AI)
            'has_title': bool(soup.find('title')),
            'title_length': len(soup.find('title').text) if soup.find('title') else 0,
            'has_meta_description': bool(soup.find('meta', {'name': 'description'})),
            'description_length': len(soup.find('meta', {'name': 'description'}).get('content', '')) if soup.find('meta', {'name': 'description'}) else 0,
            'has_og_tags': bool(soup.find('meta', property=re.compile('^og:'))),
            'has_twitter_card': bool(soup.find('meta', {'name': 'twitter:card'})),
            'has_canonical': bool(soup.find('link', {'rel': 'canonical'})),
            
            # АВТОРСТВО И ДОСТОВЕРНОСТЬ
            'has_author': bool(soup.find('meta', {'name': 'author'}) or soup.find(class_=re.compile('author', re.I))),
            'has_publish_date': bool(soup.find('meta', property='article:published_time') or soup.find('time')),
            'has_update_date': bool(soup.find('meta', property='article:modified_time')),
            
            # ПОЛЕЗНЫЕ ЭЛЕМЕНТЫ ДЛЯ LLM
            'has_lists': len(soup.find_all(['ul', 'ol'])) > 0,
            'list_count': len(soup.find_all(['ul', 'ol'])),
            'has_tables': len(soup.find_all('table')) > 0,
            'table_count': len(soup.find_all('table')),
            'has_code_blocks': bool(soup.find(['code', 'pre'])),
            'code_block_count': len(soup.find_all(['code', 'pre'])),
            'has_blockquotes': bool(soup.find('blockquote')),
            
            # ДОСТУПНОСТЬ ДЛЯ AI КРАУЛЕРОВ
            'img_count': len(soup.find_all('img')),
            'img_with_alt': len([img for img in soup.find_all('img') if img.get('alt')]),
            'alt_coverage': len([img for img in soup.find_all('img') if img.get('alt')]) / max(len(soup.find_all('img')), 1),
            'has_video': bool(soup.find(['video', 'iframe'])),
            'has_infographics': bool(soup.find('img', alt=re.compile('infographic', re.I))) if soup.find_all('img') else False,
            'link_count': len(soup.find_all('a')),
            'internal_links': len([a for a in soup.find_all('a') if a.get('href', '').startswith('/')]),
            'external_links': len([a for a in soup.find_all('a') if a.get('href', '').startswith('http')]),
            'link_density': len(soup.find_all('a')) / max(len(words), 1),
            'has_nav_menu': bool(soup.find('nav')),
            'has_breadcrumbs': bool(soup.find(class_=re.compile('breadcrumb', re.I))),
            
            # КАЧЕСТВЕННЫЕ ИНДИКАТОРЫ
            'has_citations': bool(re.search(r'(источник|reference|cite|bibliography)', text or '', re.I)),
            'has_examples': bool(re.search(r'(например|example|instance|demonstration)', text or '', re.I)),
            'has_definitions': bool(re.search(r'(определение|definition|означает|means)', text or '', re.I)),
            'question_count': len(re.findall(r'\?', text or '')),
            'has_faq': bool(re.search(r'(FAQ|frequently asked|часто задаваемые|вопрос-ответ)', text or '', re.I)),
            
            # ДОПОЛНИТЕЛЬНЫЕ МЕТРИКИ
            'rich_snippets': sum([
                1 if 'schema.org' in html.lower() else 0,
                1 if soup.find('meta', property=re.compile('^og:')) else 0,
                1 if soup.find('script', type='application/ld+json') else 0
            ]),
            'content_depth_score': min(100, (len(words) / 15) + 
                                      (20 if soup.find('table') else 0) + 
                                      (15 if soup.find(['code', 'pre']) else 0) + 
                                      (10 if len(soup.find_all(['ul', 'ol'])) > 2 else 0)),
            'structured_headings': bool(soup.find('h1') and soup.find('h2')),
        }
        
        return features
    except Exception as e:
        print(f"❌ Ошибка извлечения признаков: {e}")
        return None


def generate_recommendations(features_dict, prediction, probability):
    """Генерация рекомендаций для GEO (Generative Engine Optimization)"""
    recommendations = []
    
    # Если модель предсказала "плохо"
    if prediction == 0:
        recommendations.append({
            'priority': 'high',
            'text': '⚠️ Контент НЕ оптимизирован для генеративных AI (ChatGPT, Claude, Gemini). Требуются существенные улучшения для LLM-friendly структуры.'
        })
    
    # === КАЧЕСТВО КОНТЕНТА ===
    if features_dict.get('word_count', 0) < 800:
        recommendations.append({
            'priority': 'high',
            'text': f'Увеличьте глубину контента (сейчас {features_dict.get("word_count", 0)} слов) → LLM предпочитают развернутые ответы минимум 800-1500 слов с примерами и объяснениями'
        })
    
    # === СТРУКТУРА ===
    if not features_dict.get('has_semantic_html'):
        recommendations.append({
            'priority': 'high',
            'text': 'Используйте семантические HTML5 теги (<article>, <section>, <header>, <footer>) → Помогает AI понять структуру страницы'
        })
    
    if not features_dict.get('has_article_tag'):
        recommendations.append({
            'priority': 'medium',
            'text': 'Оберните основной контент в тег <article> → AI легче выделит главную информацию'
        })
    
    if features_dict.get('h1_count', 0) == 0:
        recommendations.append({
            'priority': 'high',
            'text': 'Добавьте заголовок H1 с четкой темой страницы → Первое что читает AI для понимания контекста'
        })
    
    if features_dict.get('h2_count', 0) + features_dict.get('h3_count', 0) < 3:
        recommendations.append({
            'priority': 'medium',
            'text': 'Структурируйте контент подзаголовками H2-H3 → Логическая иерархия помогает AI парсить информацию'
        })
    
    # === СТРУКТУРИРОВАННЫЕ ДАННЫЕ ===
    if not features_dict.get('has_schema'):
        recommendations.append({
            'priority': 'high',
            'text': 'Внедрите Schema.org разметку (Article, BlogPosting, FAQPage, HowTo) → LLM используют структурированные данные для точного цитирования'
        })
    
    if not features_dict.get('has_json_ld'):
        recommendations.append({
            'priority': 'high',
            'text': 'Добавьте JSON-LD разметку с ключевыми сущностями → Формат предпочитаемый современными AI для извлечения фактов'
        })
    
    if not features_dict.get('has_faq_schema') and features_dict.get('question_count', 0) > 2:
        recommendations.append({
            'priority': 'medium',
            'text': 'Добавьте FAQPage Schema для вопросов-ответов → AI часто цитируют FAQ-блоки в ответах пользователям'
        })
    
    # === МЕТА-ДАННЫЕ ===
    if not features_dict.get('has_title') or features_dict.get('title_length', 0) < 30:
        recommendations.append({
            'priority': 'high',
            'text': f'Создайте информативный <title> (50-60 символов, сейчас {features_dict.get("title_length", 0)}) → AI используют title для понимания темы'
        })
    
    if not features_dict.get('has_meta_description') or features_dict.get('description_length', 0) < 100:
        recommendations.append({
            'priority': 'high',
            'text': f'Добавьте мета-тег description (140-160 символов, сейчас {features_dict.get("description_length", 0)}) → Краткое резюме для AI о содержании страницы'
        })
    
    if not features_dict.get('has_og_tags'):
        recommendations.append({
            'priority': 'medium',
            'text': 'Добавьте OpenGraph теги (og:title, og:description, og:image) → Социальные AI и краулеры используют для контекста'
        })
    
    if not features_dict.get('has_canonical'):
        recommendations.append({
            'priority': 'low',
            'text': 'Укажите canonical URL → Помогает AI избежать дублирования контента'
        })
    
    # === АВТОРСТВО ===
    if not features_dict.get('has_author'):
        recommendations.append({
            'priority': 'medium',
            'text': 'Укажите автора контента (мета-тег author или Schema Person) → Повышает доверие AI к источнику'
        })
    
    if not features_dict.get('has_publish_date'):
        recommendations.append({
            'priority': 'medium',
            'text': 'Добавьте дату публикации (<time> или article:published_time) → AI оценивают актуальность информации'
        })
    
    # === ПОЛЕЗНЫЕ ЭЛЕМЕНТЫ ===
    if not features_dict.get('has_lists') and features_dict.get('word_count', 0) > 500:
        recommendations.append({
            'priority': 'low',
            'text': 'Используйте списки (<ul>, <ol>) для перечислений → AI легче извлекают структурированную информацию из списков'
        })
    
    if not features_dict.get('has_examples'):
        recommendations.append({
            'priority': 'medium',
            'text': 'Добавьте практические примеры и демонстрации → LLM предпочитают контент с конкретными примерами использования'
        })
    
    if not features_dict.get('has_definitions'):
        recommendations.append({
            'priority': 'low',
            'text': 'Включите определения ключевых терминов → Помогает AI точнее понимать и объяснять концепции'
        })
    
    # === ДОСТУПНОСТЬ ===
    img_coverage = features_dict.get('alt_coverage', 0)
    if features_dict.get('img_count', 0) > 0 and img_coverage < 0.8:
        recommendations.append({
            'priority': 'medium',
            'text': f'Добавьте alt-атрибуты к изображениям (сейчас покрытие {int(img_coverage*100)}%) → AI не видят изображения, им нужны текстовые описания'
        })
    
    # Если сайт отличный
    if not recommendations and prediction == 1:
        recommendations.append({
            'priority': 'info',
            'text': '✅ Контент отлично оптимизирован для генеративных AI! Структура понятна для LLM, продолжайте поддерживать качество.'
        })
    
    return recommendations


@app.route('/health', methods=['GET'])
def health():
    """Проверка состояния API"""
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None,
        'features_count': len(feature_names) if feature_names else 0,
        'timestamp': datetime.now().isoformat()
    })


def calculate_category_scores(features_dict):
    """Расчет оценок по категориям GEO-оптимизации"""
    
    # === 1. СТРУКТУРИРОВАННЫЕ ДАННЫЕ (Schema.org) ===
    schema_has_schema = features_dict.get('has_schema', False)
    schema_has_og = features_dict.get('has_og_tags', False)
    schema_rich_snippets = features_dict.get('rich_snippets', 0)
    
    # Детализация по параметрам
    schema_details = [
        {
            'name': 'Schema.org разметка',
            'percent': 100 if schema_has_schema else 0,
            'status': 'excellent' if schema_has_schema else 'poor',
            'tip': 'Добавьте JSON-LD разметку' if not schema_has_schema else 'Отлично!'
        },
        {
            'name': 'OpenGraph теги',
            'percent': 100 if schema_has_og else 0,
            'status': 'excellent' if schema_has_og else 'poor',
            'tip': 'Добавьте og:title, og:description, og:image' if not schema_has_og else 'Отлично!'
        },
        {
            'name': 'Rich Snippets',
            'percent': min(100, schema_rich_snippets * 33),
            'status': 'excellent' if schema_rich_snippets >= 3 else ('good' if schema_rich_snippets == 2 else ('medium' if schema_rich_snippets == 1 else 'poor')),
            'tip': f'Обнаружено {schema_rich_snippets}/3 типов разметки'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    schema_percent = int(sum(d['percent'] for d in schema_details) / len(schema_details))
    
    # === 2. HTML-РАЗМЕТКА ===
    html_has_semantic = features_dict.get('has_semantic_html', False)
    html_structured_headings = features_dict.get('structured_headings', False)
    html_has_h1 = features_dict.get('has_h1', False)
    html_heading_ratio = features_dict.get('heading_ratio', 0)
    html_has_lists = features_dict.get('has_lists', False)
    
    # Детализация по параметрам
    html_details = [
        {
            'name': 'Семантические теги',
            'percent': 100 if html_has_semantic else 0,
            'status': 'excellent' if html_has_semantic else 'poor',
            'tip': 'Используйте article, section, nav, aside' if not html_has_semantic else 'Отлично!'
        },
        {
            'name': 'Структура заголовков',
            'percent': 100 if html_structured_headings else 0,
            'status': 'excellent' if html_structured_headings else 'poor',
            'tip': 'Добавьте H1 и H2 для структуры' if not html_structured_headings else 'Отлично!'
        },
        {
            'name': 'Наличие H1',
            'percent': 100 if html_has_h1 else 0,
            'status': 'excellent' if html_has_h1 else 'poor',
            'tip': 'Добавьте главный заголовок H1' if not html_has_h1 else 'Отлично!'
        },
        {
            'name': 'Соотношение заголовков',
            'percent': min(100, int(html_heading_ratio * 40)),
            'status': 'excellent' if html_heading_ratio > 2.5 else ('good' if html_heading_ratio > 1.5 else ('medium' if html_heading_ratio > 0.5 else 'poor')),
            'tip': f'Текущее: {html_heading_ratio:.1f}% (рекомендуется > 1.5%)'
        },
        {
            'name': 'Списки (ul/ol)',
            'percent': 100 if html_has_lists else 0,
            'status': 'excellent' if html_has_lists else 'poor',
            'tip': 'Добавьте маркированные или нумерованные списки' if not html_has_lists else 'Отлично!'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    html_percent = int(sum(d['percent'] for d in html_details) / len(html_details))
    
    # === 3. КАЧЕСТВО КОНТЕНТА ===
    word_count = features_dict.get('word_count', 0)
    content_has_deep = features_dict.get('has_deep_content', False)
    content_depth_score = features_dict.get('content_depth_score', 0)
    content_has_faq = features_dict.get('has_faq', False)
    
    # Детализация по параметрам
    content_details = [
        {
            'name': 'Объем текста',
            'percent': min(100, int((word_count / 1500) * 100)),
            'status': 'excellent' if word_count >= 1500 else ('good' if word_count >= 800 else ('medium' if word_count >= 400 else 'poor')),
            'tip': f'{word_count} слов (рекомендуется ≥800 для LLM)'
        },
        {
            'name': 'Глубина контента',
            'percent': 100 if content_has_deep else 0,
            'status': 'excellent' if content_has_deep else 'poor',
            'tip': 'Добавьте развернутые объяснения' if not content_has_deep else 'Контент достаточно глубокий'
        },
        {
            'name': 'Качество разработки',
            'percent': min(100, int(content_depth_score)),
            'status': 'excellent' if content_depth_score > 70 else ('good' if content_depth_score > 50 else ('medium' if content_depth_score > 30 else 'poor')),
            'tip': f'Оценка: {int(content_depth_score)}/100 (таблицы, код, списки)'
        },
        {
            'name': 'FAQ секция',
            'percent': 100 if content_has_faq else 0,
            'status': 'excellent' if content_has_faq else 'poor',
            'tip': 'Добавьте FAQ для LLM' if not content_has_faq else 'FAQ обнаружен'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    content_percent = int(sum(d['percent'] for d in content_details) / len(content_details))
    
    # === 4. МУЛЬТИМЕДИА И ALT-ТЕКСТЫ ===
    alt_coverage = features_dict.get('alt_coverage', 0)
    media_has_video = features_dict.get('has_video', False)
    media_img_count = features_dict.get('img_count', 0)
    media_has_infographics = features_dict.get('has_infographics', False)
    
    # Детализация по параметрам
    media_details = [
        {
            'name': 'Alt-тексты изображений',
            'percent': int(alt_coverage * 100),
            'status': 'excellent' if alt_coverage >= 0.9 else ('good' if alt_coverage >= 0.7 else ('medium' if alt_coverage >= 0.5 else 'poor')),
            'tip': f'{int(alt_coverage * 100)}% изображений с alt (рекомендуется 100%)'
        },
        {
            'name': 'Видео контент',
            'percent': 100 if media_has_video else 0,
            'status': 'excellent' if media_has_video else 'medium',
            'tip': 'Видео обнаружено' if media_has_video else 'Видео отсутствует (не критично)'
        },
        {
            'name': 'Наличие изображений',
            'percent': 100 if media_img_count > 0 else 0,
            'status': 'excellent' if media_img_count > 5 else ('good' if media_img_count > 0 else 'poor'),
            'tip': f'{media_img_count} изображений на странице'
        },
        {
            'name': 'Инфографика',
            'percent': 100 if media_has_infographics else 0,
            'status': 'excellent' if media_has_infographics else 'medium',
            'tip': 'Инфографика обнаружена' if media_has_infographics else 'Инфографика не найдена (не критично)'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    media_percent = int(sum(d['percent'] for d in media_details) / len(media_details))
    
    # === 5. НАВИГАЦИЯ И ССЫЛКИ ===
    internal_links = features_dict.get('internal_links', 0)
    nav_has_breadcrumbs = features_dict.get('has_breadcrumbs', False)
    nav_has_menu = features_dict.get('has_nav_menu', False)
    nav_link_density = features_dict.get('link_density', 0)
    
    # Детализация по параметрам
    nav_details = [
        {
            'name': 'Внутренние ссылки',
            'percent': min(100, int((internal_links / 10) * 100)),
            'status': 'excellent' if internal_links >= 10 else ('good' if internal_links >= 5 else ('medium' if internal_links >= 2 else 'poor')),
            'tip': f'{internal_links} внутренних ссылок (рекомендуется ≥10)'
        },
        {
            'name': 'Breadcrumbs (хлебные крошки)',
            'percent': 100 if nav_has_breadcrumbs else 0,
            'status': 'excellent' if nav_has_breadcrumbs else 'poor',
            'tip': 'Breadcrumbs обнаружены' if nav_has_breadcrumbs else 'Добавьте breadcrumbs для навигации'
        },
        {
            'name': 'Навигационное меню',
            'percent': 100 if nav_has_menu else 0,
            'status': 'excellent' if nav_has_menu else 'poor',
            'tip': 'Меню навигации найдено' if nav_has_menu else 'Добавьте <nav> с меню'
        },
        {
            'name': 'Плотность ссылок',
            'percent': 100 if nav_link_density < 0.1 else (50 if nav_link_density < 0.2 else 0),
            'status': 'excellent' if nav_link_density < 0.1 else ('medium' if nav_link_density < 0.2 else 'poor'),
            'tip': f'{nav_link_density:.1%} плотность (оптимально < 10%)'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    nav_percent = int(sum(d['percent'] for d in nav_details) / len(nav_details))
    
    # === 6. SEO-ОСНОВЫ ===
    seo_has_title = features_dict.get('has_title', False)
    seo_has_description = features_dict.get('has_meta_description', False)
    seo_has_canonical = features_dict.get('has_canonical', False)
    seo_has_og = features_dict.get('has_og_tags', False)
    seo_has_twitter = features_dict.get('has_twitter_card', False)
    
    # Детализация по параметрам
    seo_details = [
        {
            'name': 'Title tag',
            'percent': 100 if seo_has_title else 0,
            'status': 'excellent' if seo_has_title else 'poor',
            'tip': '<title> найден' if seo_has_title else 'Добавьте <title> в <head>'
        },
        {
            'name': 'Meta description',
            'percent': 100 if seo_has_description else 0,
            'status': 'excellent' if seo_has_description else 'poor',
            'tip': 'Description найден' if seo_has_description else 'Добавьте meta description (140-160 символов)'
        },
        {
            'name': 'Canonical URL',
            'percent': 100 if seo_has_canonical else 0,
            'status': 'excellent' if seo_has_canonical else 'medium',
            'tip': 'Canonical настроен' if seo_has_canonical else 'Добавьте <link rel="canonical">'
        },
        {
            'name': 'OpenGraph теги',
            'percent': 100 if seo_has_og else 0,
            'status': 'excellent' if seo_has_og else 'poor',
            'tip': 'OG теги найдены' if seo_has_og else 'Добавьте og:title, og:description, og:image'
        },
        {
            'name': 'Twitter Card',
            'percent': 100 if seo_has_twitter else 0,
            'status': 'excellent' if seo_has_twitter else 'medium',
            'tip': 'Twitter Card настроен' if seo_has_twitter else 'Добавьте twitter:card, twitter:title'
        }
    ]
    
    # Общий процент = среднее арифметическое всех параметров
    seo_percent = int(sum(d['percent'] for d in seo_details) / len(seo_details))
    
    # Формируем результат
    return {
        'schema': {
            'name': 'Структурированные данные (Schema.org)',
            'icon': '📋',
            'score': schema_percent,
            'status': get_status(schema_percent),
            'description': 'Schema.org, OpenGraph, Rich Snippets',
            'details': schema_details  # ← НОВОЕ: детализация
        },
        'html': {
            'name': 'HTML-разметка и семантика',
            'icon': '🏗️',
            'score': html_percent,
            'status': get_status(html_percent),
            'description': 'Семантические теги, заголовки, структура',
            'details': html_details  # ← НОВОЕ: детализация
        },
        'content': {
            'name': 'Качество и глубина контента',
            'icon': '📝',
            'score': content_percent,
            'status': get_status(content_percent),
            'description': 'Объем текста, развернутость, FAQ',
            'details': content_details  # ← НОВОЕ: детализация
        },
        'media': {
            'name': 'Мультимедиа и доступность',
            'icon': '🖼️',
            'score': media_percent,
            'status': get_status(media_percent),
            'description': 'Alt-тексты, изображения, видео',
            'details': media_details  # ← НОВОЕ: детализация
        },
        'navigation': {
            'name': 'Навигация и внутренние ссылки',
            'icon': '🔗',
            'score': nav_percent,
            'status': get_status(nav_percent),
            'description': 'Внутренняя перелинковка, breadcrumbs',
            'details': nav_details  # ← НОВОЕ: детализация
        },
        'seo': {
            'name': 'SEO-основы',
            'icon': '🎯',
            'score': seo_percent,
            'status': get_status(seo_percent),
            'description': 'Title, description, canonical, OG-теги',
            'details': seo_details  # ← НОВОЕ: детализация
        }
    }


def get_status(score):
    """Получить статус по оценке"""
    if score >= 80:
        return 'excellent'  # Отлично
    elif score >= 60:
        return 'good'       # Хорошо
    elif score >= 40:
        return 'medium'     # Средне
    else:
        return 'poor'       # Плохо


@app.route('/api/ml-analyze', methods=['POST'])
@require_tokens(tokens_needed=1)
def ml_analyze():
    """
    Главный endpoint для ML анализа сайта
    
    Request:
        {
            "url": "https://example.com"
        }
    
    Response:
        {
            "prediction": 0 или 1,
            "probability": {"bad": 0.2, "good": 0.8},
            "score": 80.0,
            "recommendations": [...]
        }
    """
    
    if model is None:
        return jsonify({
            'error': 'Model not loaded',
            'message': 'ML модель не загружена. Запустите train_model.py'
        }), 500
    
    # Получаем URL из запроса
    data = request.json
    url = data.get('url')
    
    if not url:
        return jsonify({'error': 'URL required'}), 400
    
    if not url.startswith('http'):
        url = 'https://' + url
    
    print(f"\n🔍 Анализирую: {url}")
    
    # Загружаем сайт
    html = fetch_site(url)
    if not html:
        return jsonify({
            'error': 'site_not_found',
            'message': 'Не удалось загрузить сайт. Возможные причины: сайт недоступен, блокирует запросы, требует JavaScript или слишком большой. Проверьте консоль API для деталей.'
        }), 404
    
    # Проверяем минимальный размер контента
    if len(html) < 100:
        print(f"   ⚠️ Контент слишком мал ({len(html)} символов), возможно сайт требует JavaScript")
        return jsonify({
            'error': 'site_not_found',
            'message': 'Сайт загружен, но контент слишком мал. Возможно, сайт требует JavaScript для отображения контента (SPA).'
        }), 404
    
    print(f"   ✅ Загружено: {len(html):,} символов")
    
    # Извлекаем текст
    soup = BeautifulSoup(html, 'html.parser')
    text = soup.get_text()
    
    # Извлекаем признаки
    features_dict = extract_features(html, text)
    if not features_dict:
        return jsonify({
            'error': 'feature_extraction_failed',
            'message': 'Не удалось извлечь признаки из сайта'
        }), 500
    
    print(f"   ✅ Извлечено признаков: {len(features_dict)}")
    
    # Преобразуем в нужный формат для модели
    try:
        features_list = [features_dict.get(f, 0) for f in feature_names]
    except Exception as e:
        return jsonify({
            'error': 'feature_mismatch',
            'message': f'Ошибка формирования признаков: {e}'
        }), 500
    
    # === ПРЕДСКАЗАНИЕ МОДЕЛИ ===
    try:
        prediction = model.predict([features_list])[0]
        probability = model.predict_proba([features_list])[0]
        
        print(f"   🎯 Предсказание: {prediction} ({'ХОРОШИЙ' if prediction == 1 else 'ПЛОХОЙ'})")
        print(f"   📊 Вероятности: Плохой={probability[0]:.2f}, Хороший={probability[1]:.2f}")
    except Exception as e:
        return jsonify({
            'error': 'prediction_failed',
            'message': f'Ошибка предсказания: {e}'
        }), 500
    
    # Генерируем рекомендации
    recommendations = generate_recommendations(features_dict, prediction, probability)
    print(f"   💡 Сгенерировано рекомендаций: {len(recommendations)}")
    
    # === РАСЧЕТ ОЦЕНОК ПО КАТЕГОРИЯМ ===
    categories = calculate_category_scores(features_dict)
    print(f"   📊 Категории оценены: {len(categories)}")
    
    # === AI АНАЛИЗ ЧЕРЕЗ НЕЙРОСЕТЬ ===
    ai_analysis = None
    try:
        print(f"   🤖 Запускаю AI анализ через Groq API (все модели)...")
        ai_analysis = ai_analyze_site(url, html)
        if ai_analysis:
            models_count = ai_analysis.get('count', 0)
            models = ai_analysis.get('models', [])
            print(f"   ✅ AI анализ успешно завершен: {models_count} моделей")
            if models:
                print(f"      Результаты (по убыванию):")
                for model_result in models:
                    name = model_result.get('display_name', 'Unknown')
                    score = model_result.get('overall_score', 0)
                    print(f"         {name}: {score}%")
        else:
            print(f"   ⚠️ AI анализ вернул None")
    except ImportError as e:
        print(f"   ❌ Ошибка импорта ai_analyzer: {e}")
        print(f"   💡 Убедитесь, что файл backend/ai_analyzer.py существует")
    except Exception as e:
        import traceback
        print(f"   ❌ Ошибка AI анализа: {e}")
        print(f"   📋 Детали ошибки:")
        traceback.print_exc()
    
    # Формируем ответ
    response = {
        'prediction': int(prediction),  # 0 = плохо, 1 = хорошо
        'probability': {
            'bad': float(probability[0]),
            'good': float(probability[1])
        },
        'score': float(probability[1] * 100),  # Оценка 0-100%
        'confidence': float(max(probability) * 100),  # Уверенность модели
        'recommendations': [r['text'] for r in recommendations],
        'recommendations_detailed': recommendations,
        'categories': categories,  # ← НОВОЕ: оценки по категориям
        'ai_analysis': ai_analysis,  # ← НОВОЕ: AI анализ через нейросеть (может быть None)
        'features': {
            'word_count': features_dict.get('word_count', 0),
            'has_deep_content': features_dict.get('has_deep_content', False),
            'has_schema': features_dict.get('has_schema', False),
            'has_semantic_html': features_dict.get('has_semantic_html', False),
            'structured_headings': features_dict.get('structured_headings', False),
        },
        'analyzed_at': datetime.now().isoformat()
    }
    
    # Логируем финальный ответ для отладки
    print(f"   📤 Отправляю ответ API:")
    print(f"      - AI анализ: {'✅ Есть' if ai_analysis else '❌ None'}")
    if ai_analysis and ai_analysis.get('models'):
        print(f"      - Моделей: {ai_analysis.get('count', 0)}")
    
    return jsonify(response)


@app.route('/api/ai-analyze', methods=['POST'])
@require_tokens(tokens_needed=1)
def ai_analyze():
    """
    Отдельный endpoint ТОЛЬКО для AI анализа через Groq API
    Без ML модели - только AI анализ
    
    Request:
        {
            "url": "https://example.com"
        }
    
    Response:
        {
            "ai_analysis": {
                "overall_score": 85,
                "structured_data": {...},
                ...
            },
            "analyzed_at": "2025-01-01T12:00:00"
        }
    """
    # Получаем URL из запроса
    data = request.json
    url = data.get('url')
    
    if not url:
        return jsonify({'error': 'URL required'}), 400
    
    if not url.startswith('http'):
        url = 'https://' + url
    
    print(f"\n🤖 AI АНАЛИЗ (без ML): {url}")
    
    # Загружаем сайт
    html = fetch_site(url)
    if not html:
        return jsonify({
            'error': 'site_not_found',
            'message': 'Не удалось загрузить сайт. Возможные причины: сайт недоступен, блокирует запросы, требует JavaScript или слишком большой.'
        }), 404
    
    # Проверяем минимальный размер контента
    if len(html) < 100:
        return jsonify({
            'error': 'site_not_found',
            'message': 'Сайт загружен, но контент слишком мал. Возможно, сайт требует JavaScript для отображения контента (SPA).'
        }), 404
    
    print(f"   ✅ Загружено: {len(html):,} символов")
    
    # === ТОЛЬКО AI АНАЛИЗ ===
    ai_analysis = None
    try:
        print(f"   🤖 Запускаю AI анализ через Groq API (все модели)...")
        ai_analysis = ai_analyze_site(url, html)
        if ai_analysis:
            models_count = ai_analysis.get('count', 0)
            models = ai_analysis.get('models', [])
            print(f"   ✅ AI анализ успешно завершен: {models_count} моделей")
            if models:
                print(f"      Результаты (по убыванию):")
                for model_result in models:
                    name = model_result.get('display_name', 'Unknown')
                    score = model_result.get('overall_score', 0)
                    print(f"         {name}: {score}%")
        else:
            print(f"   ⚠️ AI анализ вернул None")
    except ImportError as e:
        print(f"   ❌ Ошибка импорта ai_analyzer: {e}")
        return jsonify({
            'error': 'import_error',
            'message': f'Ошибка импорта ai_analyzer: {e}'
        }), 500
    except Exception as e:
        import traceback
        print(f"   ❌ Ошибка AI анализа: {e}")
        traceback.print_exc()
        return jsonify({
            'error': 'ai_analysis_failed',
            'message': f'Ошибка AI анализа: {e}'
        }), 500
    
    if not ai_analysis:
        return jsonify({
            'error': 'ai_analysis_failed',
            'message': 'AI анализ не выполнен. Проверьте логи сервера для деталей.'
        }), 500
    
    # Формируем ответ
    response = {
        'ai_analysis': ai_analysis,
        'analyzed_at': datetime.now().isoformat(),
        'url': url
    }
    
    print(f"   📤 Отправляю AI анализ: {ai_analysis.get('overall_score', 'N/A')}%")
    
    return jsonify(response)


@app.route('/api/features', methods=['GET'])
def get_features():
    """Получить список признаков модели"""
    if feature_names is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    return jsonify({
        'features': feature_names,
        'count': len(feature_names)
    })


# ===== ENDPOINTS ДЛЯ МОНЕТИЗАЦИИ =====

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Регистрация нового пользователя"""
    data = request.json
    email = data.get('email')
    password = data.get('password')
    plan = data.get('plan', 'free')
    
    if not email or not password:
        return jsonify({
            'error': 'missing_fields',
            'message': 'Email и пароль обязательны'
        }), 400
    
    if plan not in SUBSCRIPTION_PLANS:
        return jsonify({
            'error': 'invalid_plan',
            'message': f'Неверный план. Доступные планы: {", ".join(SUBSCRIPTION_PLANS.keys())}'
        }), 400
    
    user = create_user(email, password, plan)
    if not user:
        return jsonify({
            'error': 'user_exists',
            'message': 'Пользователь с таким email уже существует'
        }), 409
    
    return jsonify({
        'success': True,
        'message': 'Пользователь успешно зарегистрирован',
        'user': user
    }), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    """Вход пользователя"""
    data = request.json
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({
            'error': 'missing_fields',
            'message': 'Email и пароль обязательны'
        }), 400
    
    user = authenticate_user(email, password)
    if not user:
        return jsonify({
            'error': 'invalid_credentials',
            'message': 'Неверный email или пароль'
        }), 401
    
    return jsonify({
        'success': True,
        'message': 'Успешный вход',
        'user': user
    })


@app.route('/api/auth/stats', methods=['GET'])
@require_auth
def get_stats():
    """Получить статистику пользователя"""
    user = request.current_user
    stats = get_user_stats(user['id'])
    
    if not stats:
        return jsonify({
            'error': 'user_not_found',
            'message': 'Пользователь не найден'
        }), 404
    
    return jsonify({
        'success': True,
        'stats': stats
    })


@app.route('/api/subscription/plans', methods=['GET'])
def get_plans():
    """Получить список доступных планов подписки"""
    return jsonify({
        'success': True,
        'plans': SUBSCRIPTION_PLANS
    })


@app.route('/api/subscription/upgrade', methods=['POST'])
@require_auth
def upgrade_subscription():
    """Обновление плана подписки"""
    data = request.json
    plan = data.get('plan')
    
    if not plan:
        return jsonify({
            'error': 'missing_plan',
            'message': 'План подписки не указан'
        }), 400
    
    if plan not in SUBSCRIPTION_PLANS:
        return jsonify({
            'error': 'invalid_plan',
            'message': f'Неверный план. Доступные планы: {", ".join(SUBSCRIPTION_PLANS.keys())}'
        }), 400
    
    user = request.current_user
    
    # В реальном приложении здесь должна быть интеграция с платежной системой
    # Для демо просто обновляем план
    success = update_subscription(user['id'], plan)
    
    if not success:
        return jsonify({
            'error': 'update_failed',
            'message': 'Не удалось обновить подписку'
        }), 500
    
    stats = get_user_stats(user['id'])
    
    return jsonify({
        'success': True,
        'message': f'Подписка обновлена на план "{SUBSCRIPTION_PLANS[plan]["name"]}"',
        'stats': stats
    })


@app.route('/api/tokens/add', methods=['POST'])
@require_auth
def add_user_tokens():
    """Добавление токенов пользователю (для админов или платежных систем)"""
    data = request.json
    tokens = data.get('tokens')
    
    if not tokens or tokens <= 0:
        return jsonify({
            'error': 'invalid_tokens',
            'message': 'Количество токенов должно быть положительным числом'
        }), 400
    
    user = request.current_user
    
    # В реальном приложении здесь должна быть проверка платежа
    # Для демо просто добавляем токены
    success = add_tokens(user['id'], tokens)
    
    if not success:
        return jsonify({
            'error': 'add_failed',
            'message': 'Не удалось добавить токены'
        }), 500
    
    stats = get_user_stats(user['id'])
    
    return jsonify({
        'success': True,
        'message': f'Добавлено {tokens} токенов',
        'stats': stats
    })


if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("🚀 GEOWL ML API SERVER")
    print("=" * 60)
    
    if model is None:
        print("\n❌ ОШИБКА: Модель не загружена!")
        print("💡 Выполните:")
        print("   1. cd ml-model")
        print("   2. python collect_data.py")
        print("   3. python train_model.py")
        print("   4. python api.py")
    else:
        print(f"\n✅ Модель загружена")
        print(f"   Признаков: {len(feature_names)}")
        print(f"\n📡 Endpoints:")
        print(f"   GET  /health                    - Проверка состояния")
        print(f"   POST /api/ml-analyze            - Полный анализ (ML + AI) [Требует токены]")
        print(f"   POST /api/ai-analyze            - ТОЛЬКО AI анализ [Требует токены]")
        print(f"   GET  /api/features              - Список признаков")
        print(f"\n💰 Монетизация:")
        print(f"   POST /api/auth/register         - Регистрация пользователя")
        print(f"   POST /api/auth/login             - Вход пользователя")
        print(f"   GET  /api/auth/stats             - Статистика пользователя [Требует токены]")
        print(f"   GET  /api/subscription/plans    - Список планов подписки")
        print(f"   POST /api/subscription/upgrade  - Обновление подписки [Требует токены]")
        print(f"   POST /api/tokens/add            - Добавление токенов [Требует токены]")
        print(f"\n🌐 Сервер запущен на: http://localhost:5000")
        print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)

