import owlImage from '../assets/owl.png';

export default function Footer({ score }) {
    const handleLinkClick = (e, href) => {
        e.preventDefault();
        const target = document.querySelector(href);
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
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-section">
                        <div className="footer-brand">
                            <img src={getOwlImage()} alt="GEOwl" className="footer-logo" />
                            <h3>GEOwl</h3>
                        </div>
                        <p>Мудрый анализ Generative Engine Optimization для вашего успеха в эпоху AI</p>
                    </div>
                    <div className="footer-section">
                        <h4>Быстрые ссылки</h4>
                        <ul className="footer-links">
                            <li><a href="#home" onClick={(e) => handleLinkClick(e, '#home')}>Главная</a></li>
                            <li><a href="#analyzer" onClick={(e) => handleLinkClick(e, '#analyzer')}>Анализатор</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; 2025 GEOwl. Все права защищены.</p>
                </div>
            </div>
        </footer>
    );
}

