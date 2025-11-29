import { useState, useEffect } from 'react';
import { getUserStats, getSubscriptionPlans, upgradeSubscription, getCurrentUser, logout } from '../utils/api';

export default function TokenBalance({ onLogout }) {
    const [stats, setStats] = useState(null);
    const [plans, setPlans] = useState(null);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState(false);
    const [showPlans, setShowPlans] = useState(false);
    const user = getCurrentUser();

    useEffect(() => {
        loadStats();
        loadPlans();
    }, []);

    const loadStats = async () => {
        const result = await getUserStats();
        if (result.success) {
            setStats(result.stats);
        }
        setLoading(false);
    };

    const loadPlans = async () => {
        const result = await getSubscriptionPlans();
        if (result.success) {
            setPlans(result.plans);
        }
    };

    const handleUpgrade = async (plan) => {
        setUpgrading(true);
        const result = await upgradeSubscription(plan);
        if (result.success) {
            await loadStats();
            setShowPlans(false);
            alert(result.message || 'Подписка обновлена!');
        } else {
            alert(result.error || 'Ошибка обновления подписки');
        }
        setUpgrading(false);
    };

    const handleLogout = () => {
        logout();
        onLogout();
    };

    if (loading) {
        return (
            <div className="token-balance">
                <div className="token-loading">Загрузка...</div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="token-balance">
                <div className="token-error">Ошибка загрузки статистики</div>
            </div>
        );
    }

    const tokensPercent = (stats.tokens / stats.tokens_per_month) * 100;
    const usedPercent = (stats.tokens_used_this_month / stats.tokens_per_month) * 100;

    return (
        <div className="token-balance">
            <div className="token-info">
                <div className="token-header">
                    <span className="token-email">{user?.email}</span>
                    <button className="token-logout" onClick={handleLogout}>Выход</button>
                </div>
                
                <div className="token-plan">
                    <span className="token-plan-name">{stats.plan_name}</span>
                    {stats.days_left > 0 && (
                        <span className="token-days">Осталось дней: {stats.days_left}</span>
                    )}
                </div>

                <div className="token-progress">
                    <div className="token-progress-label">
                        <span>Токены: {stats.tokens} / {stats.tokens_per_month}</span>
                        <span>{Math.round(tokensPercent)}%</span>
                    </div>
                    <div className="token-progress-bar">
                        <div 
                            className="token-progress-fill" 
                            style={{ width: `${tokensPercent}%` }}
                        ></div>
                    </div>
                </div>

                <div className="token-usage">
                    <div className="token-usage-item">
                        <span>Использовано в этом месяце:</span>
                        <span>{stats.tokens_used_this_month} / {stats.tokens_per_month}</span>
                    </div>
                    <div className="token-progress-bar-small">
                        <div 
                            className="token-progress-fill-small" 
                            style={{ width: `${usedPercent}%` }}
                        ></div>
                    </div>
                </div>

                <div className="token-total">
                    Всего анализов: {stats.total_analyses}
                </div>

                <button 
                    className="token-upgrade-btn" 
                    onClick={() => setShowPlans(!showPlans)}
                >
                    {showPlans ? 'Скрыть планы' : 'Обновить подписку'}
                </button>

                {showPlans && plans && (
                    <div className="token-plans">
                        <h3>Планы подписки</h3>
                        {Object.entries(plans).map(([key, plan]) => (
                            <div 
                                key={key} 
                                className={`token-plan-card ${stats.subscription_plan === key ? 'active' : ''}`}
                            >
                                <div className="token-plan-card-header">
                                    <h4>{plan.name}</h4>
                                    <div className="token-plan-price">
                                        {plan.price === 0 ? 'Бесплатно' : `${plan.price}₽/мес`}
                                    </div>
                                </div>
                                <div className="token-plan-features">
                                    <ul>
                                        {plan.features.map((feature, idx) => (
                                            <li key={idx}>{feature}</li>
                                        ))}
                                    </ul>
                                </div>
                                {stats.subscription_plan !== key && (
                                    <button
                                        className="token-plan-select"
                                        onClick={() => handleUpgrade(key)}
                                        disabled={upgrading}
                                    >
                                        {upgrading ? 'Обновление...' : 'Выбрать план'}
                                    </button>
                                )}
                                {stats.subscription_plan === key && (
                                    <div className="token-plan-current">Текущий план</div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

