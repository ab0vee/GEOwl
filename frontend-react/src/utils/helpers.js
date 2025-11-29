/**
 * Вспомогательные функции
 */

/**
 * Валидация URL
 */
export function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

/**
 * Задержка
 */
export function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Получить текст статуса
 */
export function getStatusText(status) {
    const statusMap = {
        'excellent': '✅ Отлично',
        'good': '👍 Хорошо',
        'medium': '⚠️ Средне',
        'poor': '❌ Плохо'
    };
    return statusMap[status] || 'Н/Д';
}

/**
 * Получить цвет круга в зависимости от оценки
 */
export function getScoreCircleColor(score) {
    if (score >= 80) {
        return 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'; // excellent - зеленый
    } else if (score >= 60) {
        return 'linear-gradient(135deg, #17a2b8 0%, #20c997 100%)'; // good - голубой
    } else if (score >= 40) {
        return 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'; // medium - желтый/оранжевый
    } else {
        return 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)'; // poor - красный
    }
}

/**
 * Анимация счетчика
 * @param {Function} setValue - функция setState для обновления значения
 * @param {number} start - начальное значение
 * @param {number} end - конечное значение
 * @param {number} duration - длительность анимации в мс
 * @returns {Function} функция очистки таймера
 */
export function animateCounter(setValue, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16); // 60 FPS
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        setValue(Math.round(current));
    }, 16);
    
    return () => clearInterval(timer);
}

