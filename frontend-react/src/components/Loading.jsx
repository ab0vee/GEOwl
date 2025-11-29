import { useState, useEffect } from 'react';

export default function Loading({ phase, progress, countdown }) {
    const [currentOwlImage, setCurrentOwlImage] = useState(1);

    useEffect(() => {
        // Переключаем изображения каждые 6 секунд
        const interval = setInterval(() => {
            setCurrentOwlImage(prev => prev === 1 ? 2 : 1);
        }, 6000);

        return () => clearInterval(interval);
    }, []);

    const owlImageSrc = currentOwlImage === 1 
        ? '/assets/anim_sov.webp' 
        : '/assets/anim_sov2.webp';

    return (
        <div className="loading-container">
            <div className="loading-owl">
                <img src={owlImageSrc} alt="Analyzing..." className="loading-owl-image" />
            </div>
            <h3>Анализируем ваш сайт...</h3>
            <div className="loading-bar">
                <div 
                    className="loading-progress" 
                    style={{ width: `${progress}%` }}
                ></div>
            </div>
            <p>{phase || 'Проверка мета-тегов...'}</p>
            <p className="loading-countdown">
                {countdown > 0 ? (
                    <>⏱️ Примерное время до завершения: <span>{countdown}</span> сек</>
                ) : (
                    <>⏱️ Результат будет через мгновение</>
                )}
            </p>
        </div>
    );
}

