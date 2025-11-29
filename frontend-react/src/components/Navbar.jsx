import { useState, useEffect } from 'react';
import owlImage from '../assets/owl.png';
import { getCurrentUser, logout } from '../utils/api';

export default function Navbar({ score, onAuthClick, onBalanceClick, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [clickCount, setClickCount] = useState(0);
    const [isDark, setIsDark] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const updateUser = () => {
            setUser(getCurrentUser());
        };
        
        updateUser();
        
        // Обновляем пользователя при изменении localStorage (в том же окне)
        const handleStorageChange = (e) => {
            if (e.key === 'geowl_user' || e.key === 'geowl_api_key') {
                updateUser();
            }
        };
        
        // Слушаем изменения localStorage через кастомное событие
        window.addEventListener('storage', handleStorageChange);
        
        // Также проверяем периодически (для обновления в том же окне)
        const interval = setInterval(updateUser, 500);
        
        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    useEffect(() => {
        // Инициализация темы
        const savedTheme = localStorage.getItem('theme') || 'dark';
        const body = document.body;
        const shouldBeDark = savedTheme === 'dark';
        
        if (shouldBeDark) {
            body.classList.remove('light-theme');
        } else {
            body.classList.add('light-theme');
        }
        setIsDark(shouldBeDark);

        // Navbar scroll effect
        const handleScroll = () => {
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                if (window.pageYOffset > 0) {
                    navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.15)';
                } else {
                    navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleOwlClick = () => {
        setClickCount(prev => {
            const newCount = prev + 1;
            if (newCount === 5) {
                alert('Ух-ух! 🦉 Вы нашли секретный GEO-код! Вы настоящий мастер оптимизации!');
                return 0;
            }
            return newCount;
        });
    };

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
        setMenuOpen(false);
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

    const toggleTheme = () => {
        const body = document.body;
        const newIsDark = !isDark;
        
        if (newIsDark) {
            body.classList.remove('light-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        }
        setIsDark(newIsDark);
    };

    return (
        <nav className="navbar">
            <div className="container">
                <div className="nav-brand">
                    <img 
                        src={getOwlImage()} 
                        alt="GEOwl" 
                        className="nav-logo"
                        onClick={handleOwlClick}
                        style={{ cursor: 'pointer' }}
                    />
                    <span>GEO<span className="brand-highlight">wl</span></span>
                </div>
                <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                    <li><a href="#home" className="nav-link" onClick={(e) => handleLinkClick(e, '#home')}>Главная</a></li>
                    <li><a href="#analyzer" className="nav-link" onClick={(e) => handleLinkClick(e, '#analyzer')}>Анализатор</a></li>
                </ul>
                <div className="nav-actions">
                    {user ? (
                        <>
                            <div className="nav-user-info">
                                <span className="nav-user-email" onClick={onBalanceClick} title="Баланс токенов">
                                    {user.email}
                                </span>
                                <span className="nav-user-tokens">💰 {user.tokens || 0}</span>
                            </div>
                            <button 
                                className="nav-logout-btn" 
                                onClick={() => {
                                    logout();
                                    if (onLogout) onLogout();
                                }}
                                title="Выйти"
                            >
                                Выйти
                            </button>
                        </>
                    ) : (
                        <button 
                            className="nav-auth-btn" 
                            onClick={onAuthClick}
                        >
                            Войти
                        </button>
                    )}
                    <button 
                        className="theme-toggle" 
                        onClick={toggleTheme}
                        aria-label="Переключить тему"
                    >
                        <span className="theme-icon">{isDark ? '🌙' : '☀️'}</span>
                    </button>
                </div>
                <div 
                    className={`hamburger ${menuOpen ? 'active' : ''}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        </nav>
    );
}

