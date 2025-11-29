import { useEffect } from 'react';
import owlImage from '../assets/owl.png';

export default function Hero({ score }) {
    useEffect(() => {
        // Parallax effect
        const handleScroll = () => {
            const scrolled = window.pageYOffset;
            const heroImage = document.querySelector('.owl-main');
            const floatingElements = document.querySelectorAll('.floating-element');
            
            if (heroImage && scrolled < window.innerHeight) {
                heroImage.style.transform = `translateY(${scrolled * 0.3}px)`;
                
                floatingElements.forEach((element, index) => {
                    element.style.transform = `translateY(${scrolled * (0.2 + index * 0.1)}px)`;
                });
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleButtonClick = (e) => {
        e.preventDefault();
        const target = document.querySelector('#analyzer');
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    };

    // Определяем какое изображение совы показывать в зависимости от score
    const getOwlImage = () => {
        if (score === null || score === undefined) {
            return owlImage; // По умолчанию обычная сова
        }
        if (score >= 70) {
            return '/assets/owl.png';
        } else if (score >= 30) {
            return '/assets/grustnaya%20sova-Photoroom.png';
        } else {
            return '/assets/angry-owl.png';
        }
    };

    return (
        <section id="home" className="hero">
            <div className="hero-content">
                <div className="hero-text">
                    <h1 className="hero-title">Проверьте <span className="highlight">GEO</span> и LLM-готовность сайта</h1>
                    <p className="hero-subtitle">Мгновенный анализ Generative Engine Optimization (GEO) — оптимизация контента для генеративных AI: ChatGPT, Claude, Gemini и других LLM-систем.</p>
                    <div className="hero-buttons">
                        <a href="#analyzer" className="btn btn-primary" onClick={handleButtonClick}>Начать проверку</a>
                    </div>
                </div>
                <div className="hero-image">
                    <img src={getOwlImage()} alt="GEOwl" className="owl-main" />
                    <div className="floating-element element-1">🌍</div>
                    <div className="floating-element element-3">🎯</div>
                </div>
            </div>
            <div className="hero-scroll">
                <span>Прокрутите вниз</span>
                <div className="scroll-arrow"></div>
            </div>
        </section>
    );
}

