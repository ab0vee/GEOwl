import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Analyzer from './components/Analyzer';
import Loading from './components/Loading';
import Error from './components/Error';
import Results from './components/Results';
import Footer from './components/Footer';
import Auth from './components/Auth';
import TokenBalance from './components/TokenBalance';
import { useAnalysis } from './hooks/useAnalysis';
import { getCurrentUser, setCurrentUser } from './utils/api';

function App() {
    const {
        loading,
        loadingPhase,
        loadingProgress,
        countdown,
        error,
        results,
        performAnalysis,
        reset
    } = useAnalysis();

    const [showAuth, setShowAuth] = useState(false);
    const [showBalance, setShowBalance] = useState(false);
    const [user, setUser] = useState(getCurrentUser());

    useEffect(() => {
        // Smooth scroll для anchor links
        const handleAnchorClick = (e) => {
            const anchor = e.target.closest('a[href^="#"]');
            if (anchor) {
                const href = anchor.getAttribute('href');
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const offsetTop = target.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            }
        };

        document.addEventListener('click', handleAnchorClick);
        return () => document.removeEventListener('click', handleAnchorClick);
    }, []);

    useEffect(() => {
        // Active state для nav links
        const handleScroll = () => {
            const sections = document.querySelectorAll('section[id]');
            const scrollY = window.pageYOffset;

            sections.forEach(section => {
                const sectionHeight = section.offsetHeight;
                const sectionTop = section.offsetTop - 100;
                const sectionId = section.getAttribute('id');
                const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    document.querySelectorAll('.nav-link').forEach(link => {
                        link.style.color = '';
                    });
                    if (navLink) {
                        navLink.style.color = 'var(--primary-color)';
                    }
                }
            });
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleNewAnalysis = () => {
        reset();
        const analyzerSection = document.querySelector('#analyzer');
        if (analyzerSection) {
            analyzerSection.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Определяем score из результатов для обновления совы
    const currentScore = results?.analysis?.mlScore ? Math.round(results.analysis.mlScore) : null;

    const handleAuthSuccess = (userData) => {
        setCurrentUser(userData);
        setUser(userData);
        setShowAuth(false);
    };

    const handleLogout = () => {
        setUser(null);
        setShowBalance(false);
    };

    return (
        <div className="App">
            <Navbar 
                score={currentScore} 
                onAuthClick={() => setShowAuth(true)}
                onBalanceClick={() => setShowBalance(true)}
                onLogout={handleLogout}
            />
            <Hero score={currentScore} />
            
            <Analyzer onAnalyze={performAnalysis} showForm={!loading && !error && !results} />
            
            {loading && (
                <section className="analyzer">
                    <div className="container">
                        <div className="analyzer-wrapper">
                            <Loading 
                                phase={loadingPhase}
                                progress={loadingProgress}
                                countdown={countdown}
                            />
                        </div>
                    </div>
                </section>
            )}
            
            {error && (
                <section className="analyzer">
                    <div className="container">
                        <div className="analyzer-wrapper">
                            <Error 
                                message={error}
                                onClose={handleNewAnalysis}
                                onNewAnalysis={handleNewAnalysis}
                            />
                        </div>
                    </div>
                </section>
            )}
            
            {results && !loading && !error && (
                <section className="analyzer">
                    <div className="container">
                        <div className="analyzer-wrapper">
                            <Results 
                                url={results.url}
                                analysis={results.analysis}
                                onClose={handleNewAnalysis}
                                onNewAnalysis={handleNewAnalysis}
                            />
                        </div>
                    </div>
                </section>
            )}
            
            <Footer score={currentScore} />

            {showAuth && (
                <Auth 
                    onAuthSuccess={handleAuthSuccess}
                    onClose={() => setShowAuth(false)}
                />
            )}

            {showBalance && user && (
                <div className="modal-overlay" onClick={() => setShowBalance(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <TokenBalance onLogout={handleLogout} />
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;

