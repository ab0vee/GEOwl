"""
Скрипт для тестирования ТОЛЬКО AI анализа (без ML)
Использование: python test_ai_only.py <url>
"""

import sys
import requests
import json

def check_api_health():
    """Проверка доступности API"""
    try:
        response = requests.get('http://localhost:5000/health', timeout=3)
        return response.status_code == 200
    except:
        return False


def test_ai_analysis(url):
    """Тестирование AI анализа через отдельный endpoint"""
    
    if not url.startswith('http'):
        url = 'https://' + url
    
    print(f"\n🤖 Тестирую AI анализ для: {url}")
    print("=" * 60)
    
    # Проверяем доступность API
    print("\n🔍 Проверяю доступность Backend API...")
    if not check_api_health():
        print("\n❌ Ошибка: Backend API недоступен!")
        print("\n💡 Убедитесь, что Backend API запущен:")
        print("   1. Откройте новое окно терминала")
        print("   2. Выполните:")
        print("      cd backend\\scripts")
        print("      run_api.bat")
        print("\n   Или запустите все сервисы:")
        print("      start_all.bat")
        print("\n   После запуска API попробуйте снова.")
        return
    
    print("   ✅ Backend API доступен")
    
    try:
        print(f"\n📡 Отправляю запрос к /api/ai-analyze...")
        response = requests.post(
            'http://localhost:5000/api/ai-analyze',
            json={'url': url},
            headers={'Content-Type': 'application/json'},
            timeout=120  # Увеличил таймаут для AI анализа
        )
        
        if response.status_code == 200:
            data = response.json()
            ai_analysis = data.get('ai_analysis', {})
            
            print(f"\n✅ AI анализ успешно выполнен!")
            print(f"   Общая оценка: {ai_analysis.get('overall_score', 'N/A')}%")
            print(f"\n📊 Детали по критериям:")
            
            criteria = [
                'structured_data', 'semantic_html', 'answerability',
                'authority', 'content_depth', 'navigation',
                'multimodal', 'performance', 'mobile', 'freshness'
            ]
            
            for criterion in criteria:
                if criterion in ai_analysis:
                    score = ai_analysis[criterion].get('score', 0)
                    details = ai_analysis[criterion].get('details', '')
                    print(f"   • {criterion}: {score} - {details[:100]}")
            
            print(f"\n📋 Полный ответ:")
            print(json.dumps(data, indent=2, ensure_ascii=False))
            
        else:
            error_data = response.json()
            print(f"\n❌ Ошибка: {response.status_code}")
            print(f"   Сообщение: {error_data.get('message', 'N/A')}")
            
    except requests.exceptions.ConnectionError:
        print("\n❌ Ошибка: Не удалось подключиться к API")
        print("\n💡 Убедитесь, что Backend API запущен:")
        print("   1. Откройте новое окно терминала")
        print("   2. Выполните:")
        print("      cd backend\\scripts")
        print("      run_api.bat")
        print("\n   Или запустите все сервисы:")
        print("      start_all.bat")
    except requests.exceptions.Timeout:
        print("\n❌ Ошибка: Превышено время ожидания ответа от API")
        print("   💡 AI анализ может занимать много времени. Попробуйте снова.")
    except Exception as e:
        print(f"\n❌ Ошибка: {type(e).__name__}: {e}")
        import traceback
        print("\n📋 Детали ошибки:")
        traceback.print_exc()


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Использование: python test_ai_only.py <url>")
        print("Пример: python test_ai_only.py https://example.com")
        sys.exit(1)
    
    url = sys.argv[1]
    test_ai_analysis(url)

