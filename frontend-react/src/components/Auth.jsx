import { useState } from 'react';
import { register, login, getCurrentUser, setCurrentUser } from '../utils/api';

export default function Auth({ onAuthSuccess, onClose }) {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [plan, setPlan] = useState('free');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            let result;
            if (isLogin) {
                result = await login(email, password);
            } else {
                result = await register(email, password, plan);
            }

            if (result.success) {
                setSuccess(isLogin ? 'Успешный вход!' : 'Регистрация успешна!');
                setTimeout(() => {
                    onAuthSuccess(result.user);
                    onClose();
                }, 1000);
            } else {
                setError(result.error || 'Произошла ошибка');
            }
        } catch (err) {
            setError('Ошибка подключения к серверу');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-modal">
            <div className="auth-content">
                <button className="auth-close" onClick={onClose}>×</button>
                <h2>{isLogin ? 'Вход' : 'Регистрация'}</h2>
                
                {error && <div className="auth-error">{error}</div>}
                {success && <div className="auth-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            placeholder="your@email.com"
                        />
                    </div>

                    <div className="auth-field">
                        <label>Пароль</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Минимум 6 символов"
                            minLength={6}
                        />
                    </div>

                    {!isLogin && (
                        <div className="auth-field">
                            <label>План подписки</label>
                            <select value={plan} onChange={(e) => setPlan(e.target.value)}>
                                <option value="free">Бесплатный (10 анализов/месяц)</option>
                                <option value="basic">Базовый (100 анализов/месяц) - 299₽</option>
                                <option value="premium">Премиум (500 анализов/месяц) - 999₽</option>
                                <option value="enterprise">Корпоративный (5000 анализов/месяц) - 4999₽</option>
                            </select>
                        </div>
                    )}

                    <button type="submit" className="auth-submit" disabled={loading}>
                        {loading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Зарегистрироваться')}
                    </button>
                </form>

                <div className="auth-switch">
                    {isLogin ? (
                        <p>Нет аккаунта? <button onClick={() => setIsLogin(false)}>Зарегистрироваться</button></p>
                    ) : (
                        <p>Уже есть аккаунт? <button onClick={() => setIsLogin(true)}>Войти</button></p>
                    )}
                </div>
            </div>
        </div>
    );
}

