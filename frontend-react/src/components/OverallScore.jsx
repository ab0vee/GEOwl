import { useEffect, useState } from 'react';
import { animateCounter } from '../utils/helpers';

export default function OverallScore({ analysis }) {
    const [score, setScore] = useState(0);
    const scoreValue = Math.round(analysis.mlScore);
    const confidence = Math.round(analysis.mlConfidence);
    const analysisTime = analysis.analysisTime || 0;
    const timeText = analysisTime > 0 ? ` | Время анализа: ${analysisTime} сек` : '';

    useEffect(() => {
        // Анимация счетчика
        const cleanup = animateCounter(setScore, 0, scoreValue, 1500);
        return cleanup;
    }, [scoreValue]);

    const getStatusClass = () => {
        if (scoreValue >= 80) return 'excellent';
        if (scoreValue >= 60) return 'good';
        if (scoreValue >= 40) return 'medium';
        return 'poor';
    };

    const getStatusText = () => {
        if (scoreValue >= 80) return 'Отлично! Сайт хорошо оптимизирован для LLM';
        if (scoreValue >= 60) return 'Хорошо! Есть пространство для улучшений';
        if (scoreValue >= 40) return 'Средне. Требуются улучшения';
        return 'Требуется существенная оптимизация';
    };

    return (
        <div className="overall-result">
            <div className={`overall-score-circle ${getStatusClass()}`} style={{ position: 'relative' }}>
                <div className="score-value">{score}</div>
                <div className="score-label">из 100</div>
                {scoreValue >= 70 && (
                    <img 
                        src="/assets/owl.png" 
                        alt="Сова" 
                        className="happy-owl-image"
                        style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-40px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: 'fadeInUp 0.6s ease',
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
                {scoreValue >= 30 && scoreValue < 70 && (
                    <img 
                        src="/assets/grustnaya%20sova-Photoroom.png" 
                        alt="Грустная сова" 
                        className="sad-owl-image"
                        style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-40px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: 'fadeInUp 0.6s ease',
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
                {scoreValue < 30 && (
                    <img 
                        src="/assets/angry-owl.png" 
                        alt="Злая сова" 
                        className="angry-owl-image"
                        style={{
                            width: '80px',
                            height: '80px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-40px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: 'fadeInUp 0.6s ease',
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
            </div>
            <div className="overall-info">
                <h3 style={{ color: 'white' }}>{getStatusText()}</h3>
                <p></p>
                <div className="ml-badge">
                    <div style={{
                        background: 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)',
                        color: 'white',
                        padding: '10px 20px',
                        borderRadius: '25px',
                        display: 'inline-block',
                        marginTop: '10px',
                        fontSize: '13px',
                        fontWeight: '600',
                        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)'
                    }}>
                        🤖 Анализ с помощью Machine Learning<br />
                        <small style={{ opacity: 0.9, fontSize: '12px' }}>
                            Уверенность модели: {confidence}%{timeText}
                        </small>
                    </div>
                </div>
            </div>
        </div>
    );
}

