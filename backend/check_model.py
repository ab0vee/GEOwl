"""
Скрипт для проверки информации о модели
Показывает дату создания, количество примеров и другие метаданные
"""

import os
import json
import sys
from datetime import datetime

# Устанавливаем UTF-8 для вывода
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

def check_model():
    """Проверка информации о модели"""
    model_path = 'models/geo_model.pkl'
    feature_names_path = 'models/feature_names.pkl'
    metadata_path = 'models/model_metadata.json'
    dataset_path = 'data/dataset.csv'
    
    print("=" * 60)
    print("📊 ИНФОРМАЦИЯ О МОДЕЛИ")
    print("=" * 60)
    print()
    
    # Проверка файла модели
    if os.path.exists(model_path):
        stat = os.stat(model_path)
        mod_time = datetime.fromtimestamp(stat.st_mtime)
        print(f"📁 Файл модели: {model_path}")
        print(f"   ✅ Существует")
        print(f"   📅 Дата изменения: {mod_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"   📏 Размер: {stat.st_size / 1024:.2f} KB")
        print()
    else:
        print(f"❌ Файл модели не найден: {model_path}")
        print()
    
    # Проверка файла признаков
    if os.path.exists(feature_names_path):
        stat = os.stat(feature_names_path)
        mod_time = datetime.fromtimestamp(stat.st_mtime)
        print(f"📁 Файл признаков: {feature_names_path}")
        print(f"   ✅ Существует")
        print(f"   📅 Дата изменения: {mod_time.strftime('%Y-%m-%d %H:%M:%S')}")
        print()
    else:
        print(f"❌ Файл признаков не найден: {feature_names_path}")
        print()
    
    # Проверка метаданных
    if os.path.exists(metadata_path):
        with open(metadata_path, 'r', encoding='utf-8') as f:
            metadata = json.load(f)
        
        print("📋 Метаданные модели:")
        print(f"   📅 Дата создания: {metadata.get('created_at', 'неизвестно')}")
        print(f"   📊 Примеров в обучении: {metadata.get('n_samples', 'неизвестно')}")
        print(f"   🔢 Признаков: {metadata.get('n_features', 'неизвестно')}")
        print(f"   ✅ Хороших сайтов: {metadata.get('n_good', 'неизвестно')}")
        print(f"   ❌ Плохих сайтов: {metadata.get('n_bad', 'неизвестно')}")
        print(f"   🎯 Точность: {metadata.get('accuracy', 'неизвестно')}")
        print(f"   ⏱️  Время обучения: {metadata.get('training_time_sec', 'неизвестно')} сек")
        print()
        
        # Проверка актуальности
        created_at = metadata.get('created_at')
        if created_at:
            try:
                created_dt = datetime.fromisoformat(created_at)
                now = datetime.now()
                age = now - created_dt
                print(f"   ⏰ Модель создана {age.days} дней назад")
                if age.days > 7:
                    print(f"   ⚠️  Модель устарела! Рекомендуется переобучение")
                else:
                    print(f"   ✅ Модель актуальна")
            except:
                pass
    else:
        print("⚠️  Метаданные не найдены")
        print()
    
    # Проверка датасета
    if os.path.exists(dataset_path):
        stat = os.stat(dataset_path)
        mod_time = datetime.fromtimestamp(stat.st_mtime)
        print("📂 Датасет:")
        print(f"   📁 Файл: {dataset_path}")
        print(f"   ✅ Существует")
        print(f"   📅 Дата изменения: {mod_time.strftime('%Y-%m-%d %H:%M:%S')}")
        
        # Подсчет строк в датасете
        try:
            import pandas as pd
            df = pd.read_csv(dataset_path)
            print(f"   📊 Примеров в датасете: {len(df)}")
            
            # Сравнение с метаданными
            if os.path.exists(metadata_path):
                with open(metadata_path, 'r', encoding='utf-8') as f:
                    metadata = json.load(f)
                n_samples = metadata.get('n_samples', 0)
                if len(df) > n_samples:
                    print(f"   ⚠️  В датасете больше примеров ({len(df)}) чем в модели ({n_samples})!")
                    print(f"   💡 Рекомендуется переобучение: python train_model.py --force")
                elif len(df) == n_samples:
                    print(f"   ✅ Количество примеров совпадает с моделью")
                else:
                    print(f"   ⚠️  В датасете меньше примеров ({len(df)}) чем в модели ({n_samples})")
        except Exception as e:
            print(f"   ⚠️  Не удалось прочитать датасет: {e}")
        print()
    else:
        print(f"❌ Датасет не найден: {dataset_path}")
        print()
    
    print("=" * 60)
    print("💡 Для переобучения модели:")
    print("   python train_model.py --force")
    print("=" * 60)

if __name__ == '__main__':
    check_model()

