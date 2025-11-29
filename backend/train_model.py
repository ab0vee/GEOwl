"""
GEOwl ML - Обучение модели классификации
Автор: AI Assistant
Дата: 2025-11-27
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, roc_curve
import joblib
import json
import os
from datetime import datetime

def train_model(dataset_path='data/dataset.csv', model_path='models/geo_model.pkl', force_retrain=False):
    """Обучить ML модель для классификации GEO-оптимизации"""
    
    print("=" * 60)
    print("🎓 ОБУЧЕНИЕ ML МОДЕЛИ")
    print("=" * 60)
    
    # ===== 0. ПРОВЕРКА СУЩЕСТВУЮЩЕЙ МОДЕЛИ =====
    feature_names_path = 'models/feature_names.pkl'
    metadata_path = 'models/model_metadata.json'
    
    if not force_retrain and os.path.exists(model_path) and os.path.exists(feature_names_path):
        print("\n✅ Обученная модель уже существует!")
        print(f"   📁 Модель: {model_path}")
        print(f"   📁 Признаки: {feature_names_path}")
        
        # Проверяем метаданные
        if os.path.exists(metadata_path):
            try:
                with open(metadata_path, 'r', encoding='utf-8') as f:
                    metadata = json.load(f)
                    print(f"   📊 Дата создания: {metadata.get('created_at', 'неизвестно')}")
                    print(f"   📊 Примеров в обучении: {metadata.get('n_samples', 'неизвестно')}")
                    print(f"   📊 Точность: {metadata.get('accuracy', 'неизвестно')}")
            except:
                pass
        
        print("\n💡 Модель уже обучена и готова к использованию!")
        print("   💡 Для переобучения используйте: python train_model.py --force")
        print("   💡 Или просто запустите: python api.py")
        
        # Загружаем существующую модель для возврата
        try:
            model = joblib.load(model_path)
            print(f"   ✅ Модель загружена: {len(joblib.load(feature_names_path))} признаков")
            return model
        except Exception as e:
            print(f"   ⚠️ Ошибка загрузки модели: {e}")
            print("   💡 Переходим к обучению новой модели...")
    
    # ===== 1. ЗАГРУЗКА ДАННЫХ =====
    print("\n📂 Загружаю датасет...")
    try:
        df = pd.read_csv(dataset_path)
        print(f"   ✅ Загружено: {len(df)} примеров")
    except FileNotFoundError:
        print(f"   ❌ Файл {dataset_path} не найден!")
        print("   💡 Сначала запустите: python collect_data.py")
        return None
    
    # ===== 2. ПОДГОТОВКА ДАННЫХ =====
    print("\n🔧 Подготовка данных...")
    
    # Удаляем метаданные (не используются для обучения)
    X = df.drop(['label', 'url', 'category'], axis=1, errors='ignore')
    y = df['label']
    
    print(f"   📊 Признаков: {X.shape[1]}")
    print(f"   📏 Примеров: {X.shape[0]}")
    print(f"   ✅ Хороших (label=1): {sum(y == 1)} ({sum(y == 1)/len(y)*100:.1f}%)")
    print(f"   ❌ Плохих (label=0): {sum(y == 0)} ({sum(y == 0)/len(y)*100:.1f}%)")
    
    # Проверка на пропуски
    if X.isnull().any().any():
        print("   ⚠️ Обнаружены пропущенные значения, заполняю нулями...")
        X = X.fillna(0)
    
    # ===== 3. РАЗДЕЛЕНИЕ TRAIN/TEST =====
    print("\n🔀 Разделение на train/test...")
    
    if len(df) < 10:
        print("   ⚠️ Слишком мало данных для разделения!")
        print("   💡 Используем весь датасет для обучения (не рекомендуется)")
        X_train, X_test = X, X
        y_train, y_test = y, y
        test_size = 0
    else:
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, 
            test_size=0.2,  # 20% на тест
            random_state=42,
            stratify=y  # Сохраняем пропорции классов
        )
        test_size = 0.2
    
    print(f"   🎯 Train: {len(X_train)} примеров ({100-test_size*100:.0f}%)")
    print(f"   🎯 Test:  {len(X_test)} примеров ({test_size*100:.0f}%)")
    
    # ===== 4. ОБУЧЕНИЕ МОДЕЛИ =====
    print("\n🧠 Обучение Random Forest...")
    print("   Параметры:")
    print("   - n_estimators: 100 деревьев")
    print("   - max_depth: 10 уровней")
    print("   - random_state: 42")
    
    start_time = datetime.now()
    
    model = RandomForestClassifier(
        n_estimators=100,      # Количество деревьев
        max_depth=10,          # Максимальная глубина
        min_samples_split=5,   # Минимум сэмплов для разбиения
        min_samples_leaf=2,    # Минимум сэмплов в листе
        random_state=42,
        n_jobs=-1              # Использовать все CPU
    )
    
    model.fit(X_train, y_train)
    
    training_time = (datetime.now() - start_time).total_seconds()
    print(f"   ✅ Обучение завершено за {training_time:.2f} сек!")
    
    # ===== 5. ОЦЕНКА КАЧЕСТВА =====
    print("\n📊 Оценка качества на тестовых данных...")
    
    if test_size > 0:
        y_pred = model.predict(X_test)
        y_proba = model.predict_proba(X_test)[:, 1]
        
        print("\n" + "=" * 60)
        print("CLASSIFICATION REPORT")
        print("=" * 60)
        print(classification_report(
            y_test, y_pred, 
            target_names=['Плохой (0)', 'Хороший (1)'],
            digits=3
        ))
        
        print("=" * 60)
        print("CONFUSION MATRIX")
        print("=" * 60)
        cm = confusion_matrix(y_test, y_pred)
        print(f"                Predicted")
        print(f"              0 (Bad)  1 (Good)")
        print(f"Actual  0    {cm[0][0]:6d}    {cm[0][1]:6d}  ← True Negatives / False Positives")
        print(f"        1    {cm[1][0]:6d}    {cm[1][1]:6d}  ← False Negatives / True Positives")
        print()
        
        # ROC AUC
        try:
            auc = roc_auc_score(y_test, y_proba)
            print(f"🎯 ROC AUC Score: {auc:.3f}")
        except:
            print("⚠️ Не удалось вычислить ROC AUC")
        
        # Accuracy
        accuracy = model.score(X_test, y_test)
        print(f"🎯 Accuracy: {accuracy:.3f} ({accuracy*100:.1f}%)")
    else:
        print("   ⚠️ Тестовый набор отсутствует, оценка на train...")
        accuracy = model.score(X_train, y_train)
        print(f"   Train Accuracy: {accuracy:.3f}")
    
    # ===== 6. КРОСС-ВАЛИДАЦИЯ =====
    if len(df) >= 10:
        print("\n🔄 Кросс-валидация (5-fold)...")
        cv_scores = cross_val_score(model, X, y, cv=min(5, len(df)), scoring='f1')
        print(f"   F1-scores: {[f'{s:.3f}' for s in cv_scores]}")
        print(f"   Mean F1: {cv_scores.mean():.3f} (±{cv_scores.std():.3f})")
    
    # ===== 7. ВАЖНОСТЬ ПРИЗНАКОВ =====
    print("\n🔍 Топ-10 самых важных признаков:")
    feature_importance = pd.DataFrame({
        'feature': X.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    for i, row in feature_importance.head(10).iterrows():
        bar = '█' * int(row['importance'] * 100)
        print(f"   {row['feature']:25s} {row['importance']:6.3f} {bar}")
    
    # ===== 8. СОХРАНЕНИЕ МОДЕЛИ =====
    print("\n💾 Сохранение модели...")
    
    # Сохраняем модель
    joblib.dump(model, model_path)
    print(f"   ✅ Модель: {model_path}")
    
    # Сохраняем имена признаков
    feature_names_path = 'models/feature_names.pkl'
    joblib.dump(X.columns.tolist(), feature_names_path)
    print(f"   ✅ Признаки: {feature_names_path}")
    
    # Сохраняем метаданные
    metadata = {
        'created_at': datetime.now().isoformat(),
        'n_samples': len(df),
        'n_features': X.shape[1],
        'n_good': int(sum(y == 1)),
        'n_bad': int(sum(y == 0)),
        'accuracy': float(accuracy) if test_size > 0 else None,
        'training_time_sec': training_time,
        'feature_importance': feature_importance.head(10).to_dict('records')
    }
    
    metadata_path = 'models/model_metadata.json'
    with open(metadata_path, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)
    print(f"   ✅ Метаданные: {metadata_path}")
    
    print("\n" + "=" * 60)
    print("✅ ОБУЧЕНИЕ ЗАВЕРШЕНО УСПЕШНО!")
    print("=" * 60)
    print("\n💡 Следующие шаги:")
    print("   1. Запустите API сервер: python api.py")
    print("   2. Откройте сайт в браузере и протестируйте")
    print("   3. Для переобучения: снова запустите python train_model.py")
    
    return model


if __name__ == '__main__':
    import sys
    
    # Проверяем аргументы командной строки
    force_retrain = '--force' in sys.argv or '-f' in sys.argv
    
    if force_retrain:
        print("\n🔄 ПРИНУДИТЕЛЬНОЕ ПЕРЕОБУЧЕНИЕ МОДЕЛИ\n")
    else:
        print("\n🚀 Запуск обучения модели...\n")
        print("💡 Подсказка: если модель уже существует, она будет использована.")
        print("💡 Для принудительного переобучения используйте: python train_model.py --force\n")
    
    model = train_model(force_retrain=force_retrain)
    
    if model is not None:
        print("\n🎉 Модель готова к использованию!")

