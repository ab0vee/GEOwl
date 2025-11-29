import { useEffect, useRef } from 'react';
import { getStatusText } from '../utils/helpers';

export default function Categories({ categories }) {
    const categoryOrder = ['schema', 'html', 'content', 'media', 'navigation', 'seo'];

    return (
        <div className="categories-section">
            <h3 className="categories-title">Детализация по категориям</h3>
            <div className="categories-grid">
                {categoryOrder.map(key => {
                    const category = categories[key];
                    if (!category) return null;
                    return <CategoryCard key={key} category={category} />;
                })}
            </div>
        </div>
    );
}

function CategoryCard({ category }) {
    const progressBarRef = useRef(null);
    const detailBarsRef = useRef([]);

    useEffect(() => {
        // Анимация прогресс-бара категории
        if (progressBarRef.current) {
            setTimeout(() => {
                progressBarRef.current.style.width = category.score + '%';
            }, 100);
        }

        // Анимация прогресс-баров деталей
        detailBarsRef.current.forEach((bar, index) => {
            if (bar) {
                setTimeout(() => {
                    const target = bar.getAttribute('data-target');
                    if (target) {
                        bar.style.width = target + '%';
                    }
                }, 100 + (index * 100));
            }
        });
    }, [category.score]);

    const statusIcon = category.status === 'excellent' ? '✅' : 
                      (category.status === 'good' ? '👍' : 
                      (category.status === 'medium' ? '⚠️' : '❌'));

    return (
        <div className={`category-card ${category.status}`}>
            <div className="category-header">
                <span className="category-icon">{category.icon}</span>
                <h4 className="category-name">{category.name}</h4>
            </div>
            <div className="category-score-container">
                <div className="category-progress-bar">
                    <div 
                        ref={progressBarRef}
                        className={`category-progress-fill ${category.status}`}
                        style={{ width: '0%' }}
                    ></div>
                </div>
                <span className="category-score-text">{category.score}%</span>
            </div>
            <p className="category-description">{category.description}</p>
            <div className={`category-status-badge ${category.status}`}>
                {getStatusText(category.status)}
            </div>
            
            {category.details && category.details.length > 0 && (
                <div className="category-details">
                    {category.details.map((detail, index) => {
                        const detailStatusIcon = detail.status === 'excellent' ? '✅' : 
                                                (detail.status === 'good' ? '👍' : 
                                                (detail.status === 'medium' ? '⚠️' : '❌'));
                        return (
                            <div key={index} className={`detail-item ${detail.status}`}>
                                <div className="detail-header">
                                    <span className="detail-name">{detailStatusIcon} {detail.name}</span>
                                    <span className="detail-percent">{detail.percent}%</span>
                                </div>
                                <div className="detail-progress-bar">
                                    <div 
                                        ref={el => detailBarsRef.current[index] = el}
                                        className={`detail-progress-fill ${detail.status}`}
                                        style={{ width: '0%' }}
                                        data-target={detail.percent}
                                    ></div>
                                </div>
                                <div className="detail-tip">{detail.tip}</div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

