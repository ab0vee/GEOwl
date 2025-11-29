export default function Recommendations({ recommendations }) {
    if (!recommendations || recommendations.length === 0) {
        return (
            <div className="recommendations">
                <h4>📋 Рекомендации по улучшению</h4>
                <ul className="recommendations-list">
                    <li style={{ color: '#28a745', fontWeight: '600' }}>
                        🎉 Отличная GEO-оптимизация! Серьезных проблем не обнаружено.
                    </li>
                </ul>
            </div>
        );
    }

    return (
        <div className="recommendations">
            <h4>📋 Рекомендации по улучшению</h4>
            <ul className="recommendations-list">
                {recommendations.map((rec, index) => {
                    const text = typeof rec === 'object' && rec.text ? rec.text : rec;
                    return (
                        <li key={index} style={{ animation: 'fadeInUp 0.5s ease' }}>
                            {text}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

