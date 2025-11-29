"""
GEOwl ML - Сбор датасета для обучения модели
Generative Engine Optimization (GEO) - оптимизация для LLM/AI

GEO = оптимизация контента для генеративных AI (ChatGPT, Claude, Gemini и др.)
Автор: AI Assistant
Дата: 2025-11-27
"""

import requests
from bs4 import BeautifulSoup
import pandas as pd
import re
import time
import json

def fetch_site(url):
    
    # Стратегия 1: Полный набор заголовков современного браузера
    headers_strategy_1 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9,ru;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        'Sec-Fetch-Dest': 'document',
        'Sec-Fetch-Mode': 'navigate',
        'Sec-Fetch-Site': 'none',
        'Sec-Fetch-User': '?1',
        'Cache-Control': 'max-age=0'
    }
    
    # Стратегия 2: Упрощенные заголовки
    headers_strategy_2 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive'
    }
    
    # Стратегия 3: Googlebot
    headers_strategy_3 = {
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9'
    }
    
    # Стратегия 4: Firefox
    headers_strategy_4 = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:131.0) Gecko/20100101 Firefox/131.0',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Connection': 'keep-alive'
    }
    
    # Стратегия 5: Научные сайты (для arxiv.org и подобных)
    headers_strategy_5 = {
        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
        'Referer': 'https://www.google.com/'
    }
    
    strategies = [
        ('Полные заголовки', headers_strategy_1, 30),
        ('Упрощенные', headers_strategy_2, 30),
        ('Googlebot', headers_strategy_3, 30),
        ('Firefox', headers_strategy_4, 30),
        ('Научные сайты', headers_strategy_5, 45)
    ]
    
    for strategy_index, (strategy_name, headers, timeout_sec) in enumerate(strategies):
        try:
            # Задержка между попытками (кроме первой)
            if strategy_index > 0:
                delay = min(2 * strategy_index, 5)
                time.sleep(delay)
            
            session = requests.Session()
            session.headers.update(headers)
            response = session.get(url, timeout=timeout_sec, allow_redirects=True, stream=True, verify=True)
            
            if not response.ok:
                session.close()
                continue
            
            content_length = response.headers.get('Content-Length')
            if content_length and int(content_length) > 10_000_000:
                session.close()
                continue
            
            html = ''
            max_size = 10_000_000
            for chunk in response.iter_content(chunk_size=8192, decode_unicode=False):
                if chunk:
                    try:
                        html += chunk.decode('utf-8')
                    except UnicodeDecodeError:
                        html += chunk.decode('utf-8', errors='ignore')
                    if len(html) > max_size:
                        break
            
            session.close()
            
            if html and len(html) > 100:
                return html
                
        except requests.exceptions.ConnectionError as e:
            error_str = str(e)
            if 'ConnectionResetError' in error_str or '10054' in error_str:
                if strategy_index < len(strategies) - 1:
                    time.sleep(3)
            continue
        except (ConnectionResetError, OSError) as e:
            if strategy_index < len(strategies) - 1:
                time.sleep(3)
            continue
        except requests.Timeout:
            continue
        except requests.exceptions.SSLError:
            continue
        except Exception:
            continue
    
    return None

def extract_features(html, text):
    """Извлечение признаков из HTML и текста сайта"""
    if not html:
        return None
    
    try:
        soup = BeautifulSoup(html, 'html.parser')
        words = text.split() if text else []
        
        # Удаляем скрипты и стили для чистого текста
        for script in soup(['script', 'style']):
            script.decompose()
        clean_text = soup.get_text()
        
        features = {
            # === КАЧЕСТВО КОНТЕНТА (для LLM) ===
            'word_count': len(words),
            'char_count': len(text or ''),
            'avg_word_length': sum(len(w) for w in words) / len(words) if words else 0,
            'has_deep_content': len(words) > 800,  # Глубокий контент для AI
            'paragraph_count': len(soup.find_all('p')),
            'avg_paragraph_length': len(words) / max(len(soup.find_all('p')), 1),
            
            # === СТРУКТУРА (семантика для LLM) ===
            'has_h1': len(soup.find_all('h1')) > 0,
            'h1_count': len(soup.find_all('h1')),
            'h2_count': len(soup.find_all('h2')),
            'h3_count': len(soup.find_all('h3')),
            'heading_ratio': (len(soup.find_all(['h1', 'h2', 'h3'])) / len(words) * 100) if words else 0,
            'has_semantic_html': bool(soup.find(['article', 'section', 'nav', 'aside', 'header', 'footer'])),
            'has_article_tag': bool(soup.find('article')),
            'has_main_tag': bool(soup.find('main')),
            
            # === СТРУКТУРИРОВАННЫЕ ДАННЫЕ (критично для LLM!) ===
            'has_schema': 'schema.org' in html.lower() or 'application/ld+json' in html.lower(),
            'has_json_ld': bool(soup.find('script', type='application/ld+json')),
            'has_article_schema': 'Article' in html or 'BlogPosting' in html,
            'has_faq_schema': 'FAQPage' in html or 'Question' in html,
            'has_howto_schema': 'HowTo' in html,
            'has_breadcrumb_schema': 'BreadcrumbList' in html,
            
            # === META ДАННЫЕ (для понимания AI) ===
            'has_title': bool(soup.find('title')),
            'title_length': len(soup.find('title').text) if soup.find('title') else 0,
            'has_meta_description': bool(soup.find('meta', {'name': 'description'})),
            'description_length': len(soup.find('meta', {'name': 'description'}).get('content', '')) if soup.find('meta', {'name': 'description'}) else 0,
            'has_og_tags': bool(soup.find('meta', property=re.compile('^og:'))),
            'has_twitter_card': bool(soup.find('meta', {'name': 'twitter:card'})),
            'has_canonical': bool(soup.find('link', {'rel': 'canonical'})),
            
            # === АВТОРСТВО И ДОСТОВЕРНОСТЬ ===
            'has_author': bool(soup.find('meta', {'name': 'author'}) or soup.find(class_=re.compile('author', re.I))),
            'has_publish_date': bool(soup.find('meta', property='article:published_time') or soup.find('time')),
            'has_update_date': bool(soup.find('meta', property='article:modified_time')),
            
            # === ПОЛЕЗНЫЕ ЭЛЕМЕНТЫ ДЛЯ LLM ===
            'has_lists': len(soup.find_all(['ul', 'ol'])) > 0,
            'list_count': len(soup.find_all(['ul', 'ol'])),
            'has_tables': len(soup.find_all('table')) > 0,
            'table_count': len(soup.find_all('table')),
            'has_code_blocks': bool(soup.find(['code', 'pre'])),
            'code_block_count': len(soup.find_all(['code', 'pre'])),
            'has_blockquotes': bool(soup.find('blockquote')),
            
            # === ДОСТУПНОСТЬ ДЛЯ AI КРАУЛЕРОВ ===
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
            
            # === КАЧЕСТВЕННЫЕ ИНДИКАТОРЫ ===
            'has_citations': bool(re.search(r'(источник|reference|cite|bibliography)', text or '', re.I)),
            'has_examples': bool(re.search(r'(например|example|instance|demonstration)', text or '', re.I)),
            'has_definitions': bool(re.search(r'(определение|definition|означает|means)', text or '', re.I)),
            'question_count': len(re.findall(r'\?', text or '')),
            'has_faq': bool(re.search(r'(FAQ|frequently asked|часто задаваемые|вопрос-ответ)', text or '', re.I)),
            
            # === ДОПОЛНИТЕЛЬНЫЕ МЕТРИКИ ===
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
        print(f"    ⚠️ Ошибка извлечения признаков: {e}")
        return None


sites_data = [
    
    # === ДОКУМЕНТАЦИЯ И ОБУЧАЮЩИЕ РЕСУРСЫ ===
    {'url': 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'label': 1, 'category': 'documentation'},
    {'url': 'https://docs.python.org/3/', 'label': 1, 'category': 'documentation'},
    {'url': 'https://www.w3schools.com', 'label': 1, 'category': 'education'},
    {'url': 'https://learn.microsoft.com', 'label': 1, 'category': 'documentation'},
    
    # === ОБРАЗОВАТЕЛЬНЫЙ КОНТЕНТ ===
    {'url': 'https://en.wikipedia.org', 'label': 1, 'category': 'knowledge'},
    {'url': 'https://www.britannica.com', 'label': 1, 'category': 'encyclopedia'},
    {'url': 'https://www.khanacademy.org', 'label': 1, 'category': 'education'},
    
    # === Q&A И СООБЩЕСТВА ===
    {'url': 'https://stackoverflow.com', 'label': 1, 'category': 'qa'},
    {'url': 'https://stackexchange.com', 'label': 1, 'category': 'qa'},
    
    # === КАЧЕСТВЕННЫЕ БЛОГИ ===
    {'url': 'https://martinfowler.com', 'label': 1, 'category': 'blog'},
    {'url': 'https://css-tricks.com', 'label': 1, 'category': 'blog'},
    {'url': 'https://www.smashingmagazine.com', 'label': 1, 'category': 'blog'},
    
    # === ТЕХНИЧЕСКИЕ РЕСУРСЫ ===
    {'url': 'https://github.com/features/copilot', 'label': 1, 'category': 'tech'},
    {'url': 'https://aws.amazon.com/documentation/', 'label': 1, 'category': 'documentation'},
    
    # === НОВОСТНЫЕ С ГЛУБОКИМ КОНТЕНТОМ ===
    {'url': 'https://arstechnica.com', 'label': 1, 'category': 'news'},
    {'url': 'https://www.theatlantic.com', 'label': 1, 'category': 'news'},
    
    # === РУССКОЯЗЫЧНЫЙ КАЧЕСТВЕННЫЙ КОНТЕНТ ===
    {'url': 'https://habr.com', 'label': 1, 'category': 'tech_community'},
    
    # === ПРИОРИТЕТНЫЕ САЙТЫ ===
    {'url': 'https://github.com', 'label': 1, 'category': 'tech'},
    {'url': 'https://www.linkedin.com', 'label': 1, 'category': 'social_professional'},
    {'url': 'https://www.reddit.com', 'label': 1, 'category': 'community'},
    {'url': 'https://www.amazon.com', 'label': 1, 'category': 'marketplace'},
    {'url': 'https://www.youtube.com', 'label': 1, 'category': 'video'},
    {'url': 'https://www.gov.ru', 'label': 1, 'category': 'government'},
    {'url': 'https://www.who.int', 'label': 1, 'category': 'health_organization'},
    {'url': 'https://www.nasa.gov', 'label': 1, 'category': 'science'},
    {'url': 'https://tass.ru', 'label': 1, 'category': 'news'},
    {'url': 'https://arxiv.org', 'label': 1, 'category': 'academic'},
    {'url': 'https://scholar.google.com', 'label': 1, 'category': 'academic'},
    {'url': 'https://www.perplexity.ai', 'label': 1, 'category': 'ai_tool'},
    
    
    # ========== ПЛОХИЕ САЙТЫ (не LLM-friendly) ==========
    
    # === ЛЕНДИНГИ БЕЗ КОНТЕНТА ===
    {'url': 'https://example.com', 'label': 0, 'category': 'landing'},
    
    # === САЙТЫ ТОЛЬКО С ВИЗУАЛОМ ===
    {'url': 'https://dribbble.com', 'label': 0, 'category': 'gallery'},
    {'url': 'https://behance.net', 'label': 0, 'category': 'gallery'},
    {'url': 'https://pinterest.com', 'label': 0, 'category': 'gallery'},
    
    # === СОЦИАЛЬНЫЕ СЕТИ (шум, мало структуры) ===
    {'url': 'https://twitter.com', 'label': 0, 'category': 'social'},
    
    # === РАЗВЛЕКАТЕЛЬНЫЕ БЕЗ ГЛУБИНЫ ===
    {'url': 'https://9gag.com', 'label': 0, 'category': 'entertainment'},
    {'url': 'https://buzzfeed.com', 'label': 0, 'category': 'entertainment'},
    
    # === МАРКЕТПЛЕЙСЫ (мало текста, много товаров) ===
    {'url': 'https://www.ebay.com', 'label': 0, 'category': 'marketplace'},
    {'url': 'https://www.aliexpress.com', 'label': 0, 'category': 'marketplace'},
    
    # === ВИДЕО-ПЛАТФОРМЫ (контент в видео, не в тексте) ===
    {'url': 'https://youtube.com', 'label': 0, 'category': 'video'},
    
    # === ФОРУМЫ С НИЗКИМ КАЧЕСТВОМ ===
    {'url': 'https://reddit.com/r/funny', 'label': 0, 'category': 'forum'},
    
    # === УСТАРЕВШИЕ/ПРОСТЫЕ САЙТЫ (старый дизайн, мало структуры) ===
    {'url': 'http://www.textfiles.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://info.cern.ch/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://motherfuckingwebsite.com/', 'label': 0, 'category': 'minimal'},
    {'url': 'http://www.mckinney.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.milwaukeeelectric.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.bobschneider.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.angelfire.com/', 'label': 0, 'category': 'old_hosting'},
    {'url': 'http://www.geocities.ws/', 'label': 0, 'category': 'old_hosting'},
    {'url': 'http://www.justinguitar.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.gutenberg.org/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.quotationspage.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.fark.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.megatokyo.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.oldversion.com/', 'label': 0, 'category': 'old_site'},
    {'url': 'http://www.textfiles.com/academics/', 'label': 0, 'category': 'old_site'},
]


def collect_dataset(save_path='data/dataset.csv'):
    """Сбор датасета с сайтов"""
    print("=" * 60)
    print("🎯 СБОР ДАТАСЕТА ДЛЯ ML МОДЕЛИ")
    print("=" * 60)
    
    dataset = []
    successful = 0
    failed = 0
    
    total = len(sites_data)
    
    for i, site in enumerate(sites_data, 1):
        print(f"\n[{i}/{total}] 🌐 {site['url']}")
        print(f"    Категория: {site.get('category', 'unknown')}")
        print(f"    Метка: {'✅ ХОРОШИЙ' if site['label'] == 1 else '❌ ПЛОХОЙ'}")
        
        # Загружаем сайт
        html = fetch_site(site['url'])
        if not html:
            print(f"    ❌ Не удалось загрузить")
            failed += 1
            continue
        
        print(f"    ✅ Загружено: {len(html)} байт")
        
        # Извлекаем текст
        soup = BeautifulSoup(html, 'html.parser')
        text = soup.get_text()
        
        # Извлекаем признаки
        features = extract_features(html, text)
        if not features:
            print(f"    ❌ Не удалось извлечь признаки")
            failed += 1
            continue
        
        # Добавляем метаданные
        features['label'] = site['label']
        features['url'] = site['url']
        features['category'] = site.get('category', 'unknown')
        
        dataset.append(features)
        successful += 1
        print(f"    ✅ Признаков извлечено: {len(features)}")
        
        # Пауза между запросами (чтобы не нагружать сайты)
        time.sleep(2)
    
    # Сохраняем в CSV
    if dataset:
        df = pd.DataFrame(dataset)
        df.to_csv(save_path, index=False)
        
        print("\n" + "=" * 60)
        print("📊 СТАТИСТИКА СБОРА ДАННЫХ")
        print("=" * 60)
        print(f"✅ Успешно: {successful}")
        print(f"❌ Ошибок: {failed}")
        print(f"📁 Сохранено в: {save_path}")
        print(f"📏 Размер датасета: {len(df)} примеров")
        print(f"   - Хороших (label=1): {sum(df['label'] == 1)}")
        print(f"   - Плохих (label=0): {sum(df['label'] == 0)}")
        print(f"🔢 Признаков: {len(df.columns) - 3}")  # минус label, url, category
        
        return df
    else:
        print("\n❌ Не удалось собрать данные!")
        return None


if __name__ == '__main__':
    print("\n🚀 Запуск сбора датасета...\n")
    df = collect_dataset()
    
    if df is not None:
        print("\n📋 ПЕРВЫЕ 5 СТРОК ДАТАСЕТА:")
        # Показываем несколько ключевых признаков для GEO
        preview_cols = ['url', 'label', 'word_count', 'has_deep_content', 'has_schema', 'structured_headings']
        # Проверяем, какие колонки существуют
        available_cols = [col for col in preview_cols if col in df.columns]
        print(df[available_cols].head())
        
        print("\n✅ Датасет готов для обучения!")
        print("💡 Следующий шаг: python train_model.py")

