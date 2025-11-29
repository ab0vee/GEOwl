/**
 * API утилиты для работы с Backend
 */

const API_BASE_URL = 'http://localhost:5000';

/**
 * Получить API ключ из localStorage
 */
function getApiKey() {
    return localStorage.getItem('geowl_api_key');
}

/**
 * Сохранить API ключ в localStorage
 */
export function setApiKey(apiKey) {
    if (apiKey) {
        localStorage.setItem('geowl_api_key', apiKey);
    } else {
        localStorage.removeItem('geowl_api_key');
    }
}

/**
 * Получить текущего пользователя из localStorage
 */
export function getCurrentUser() {
    const userStr = localStorage.getItem('geowl_user');
    return userStr ? JSON.parse(userStr) : null;
}

/**
 * Сохранить пользователя в localStorage
 */
export function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('geowl_user', JSON.stringify(user));
        setApiKey(user.api_key);
    } else {
        localStorage.removeItem('geowl_user');
        setApiKey(null);
    }
    // Триггерим событие для обновления компонентов
    window.dispatchEvent(new Event('storage'));
}

/**
 * Регистрация пользователя
 */
export async function register(email, password, plan = 'free') {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, plan })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            setCurrentUser(data.user);
            return { success: true, user: data.user };
        } else {
            return { success: false, error: data.message || 'Ошибка регистрации' };
        }
    } catch (e) {
        return { success: false, error: 'Ошибка подключения к серверу' };
    }
}

/**
 * Вход пользователя
 */
export async function login(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            setCurrentUser(data.user);
            return { success: true, user: data.user };
        } else {
            return { success: false, error: data.message || 'Неверный email или пароль' };
        }
    } catch (e) {
        return { success: false, error: 'Ошибка подключения к серверу' };
    }
}

/**
 * Выход пользователя
 */
export function logout() {
    setCurrentUser(null);
    // Триггерим событие для обновления компонентов
    window.dispatchEvent(new Event('storage'));
}

/**
 * Получить статистику пользователя
 */
export async function getUserStats() {
    const apiKey = getApiKey();
    if (!apiKey) {
        return { success: false, error: 'Необходима авторизация' };
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/stats`, {
            method: 'GET',
            headers: { 
                'Content-Type': 'application/json',
                'X-API-Key': apiKey
            }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, stats: data.stats };
        } else {
            return { success: false, error: data.message || 'Ошибка получения статистики' };
        }
    } catch (e) {
        return { success: false, error: 'Ошибка подключения к серверу' };
    }
}

/**
 * Получить список планов подписки
 */
export async function getSubscriptionPlans() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/subscription/plans`);
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, plans: data.plans };
        } else {
            return { success: false, error: 'Ошибка получения планов' };
        }
    } catch (e) {
        return { success: false, error: 'Ошибка подключения к серверу' };
    }
}

/**
 * Обновить план подписки
 */
export async function upgradeSubscription(plan) {
    const apiKey = getApiKey();
    if (!apiKey) {
        return { success: false, error: 'Необходима авторизация' };
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/api/subscription/upgrade`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'X-API-Key': apiKey
            },
            body: JSON.stringify({ plan })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            return { success: true, stats: data.stats, message: data.message };
        } else {
            return { success: false, error: data.message || 'Ошибка обновления подписки' };
        }
    } catch (e) {
        return { success: false, error: 'Ошибка подключения к серверу' };
    }
}

/**
 * Проверка доступности API
 */
export async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`, { timeout: 3000 });
        return response.status === 200;
    } catch {
        return false;
    }
}

/**
 * Анализ сайта через ML API
 */
export async function analyzeSite(url) {
    const apiKey = getApiKey();
    
    if (!apiKey) {
        return {
            error: true,
            message: 'Необходима авторизация. Пожалуйста, зарегистрируйтесь или войдите в систему.',
            requiresAuth: true
        };
    }
    
    try {
        console.log('🤖 Пробую ML API...');
        const headers = { 'Content-Type': 'application/json' };
        if (apiKey) {
            headers['X-API-Key'] = apiKey;
        }
        
        const mlRes = await fetch(`${API_BASE_URL}/api/ml-analyze`, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify({ url })
        });
        
        if (mlRes.ok) {
            const data = await mlRes.json();
            console.log('✅ ML API успешно:', data);
            
            return { 
                results: { overallScore: data.score, metrics: {} }, 
                llm: null, 
                recommendations: data.recommendations || [],
                mlScore: data.score,
                mlPrediction: data.prediction,
                mlConfidence: data.confidence,
                categories: data.categories || null,
                ai_analysis: data.ai_analysis || null,
                usedML: true
            };
        } else if (mlRes.status === 401 || mlRes.status === 403) {
            const data = await mlRes.json();
            return {
                error: true,
                message: data.message || 'Ошибка авторизации или недостаточно токенов',
                requiresAuth: mlRes.status === 401,
                insufficientTokens: mlRes.status === 403,
                userStats: data.user_stats || null
            };
        } else if (mlRes.status === 404) {
            const data = await mlRes.json();
            return {
                error: true,
                message: data.message || 'Сайт не существует или недоступен'
            };
        }
    } catch (e) {
        console.log('⚠️ ML API недоступен:', e.message);
        return {
            error: true,
            message: 'Backend API недоступен. Убедитесь, что Flask сервер запущен на http://localhost:5000. Запустите backend\\scripts\\run_api.bat'
        };
    }
    
    // Fallback на старый метод (если API недоступен)
    let text = '';
    let loadError = false;
    
    try {
        const normalized = url.replace(/^https?:\/\//, '');
        const readerUrl = `https://r.jina.ai/http://${normalized}`;
        const res = await fetch(readerUrl);
        
        if (!res.ok) {
            loadError = true;
        } else {
            text = await res.text();
        }
    } catch (e) {
        loadError = true;
    }
    
    const words = text ? text.split(/\s+/).filter(Boolean) : [];
    
    if (loadError || !text || words.length < 10) {
        return {
            error: true,
            message: 'Сайт не существует, недоступен или не содержит текстового контента. Проверьте правильность URL и попробуйте снова.'
        };
    }
    
    const signals = extractSignals(text);
    const results = generateResultsFromSignals(signals);
    const llm = classifyLLM(signals);
    return { results, llm };
}

function extractSignals(text) {
    const words = text ? text.split(/\s+/).filter(Boolean) : [];
    const hasContact = /\+?\d[\d\-\s\(\)]{7,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(text || '');
    const hasLocations = /(Москва|Санкт-Петербург|Россия|улица|проспект|город|район|область)/i.test(text || '');
    const mentionsStructured = /(schema\.org|LocalBusiness|@type|JSON-LD)/i.test(text || '');
    const hasHeadings = /(\n|^)\s*[A-ZА-Я][^\n]{10,}(\n|$)/.test(text || '');
    const contentLength = words.length;
    return { hasContact, hasLocations, mentionsStructured, hasHeadings, contentLength };
}

function generateResultsFromSignals(signals) {
    const base = Math.min(90, 30 + Math.floor((signals.contentLength || 0) / 50));
    const metaGeo = Math.max(0, Math.min(100, base + (signals.hasLocations ? 20 : -10)));
    const localContent = Math.max(0, Math.min(100, base + (signals.hasLocations ? 15 : -5)));
    const structuredData = Math.max(0, Math.min(100, base + (signals.mentionsStructured ? 25 : -15)));
    const contactInfo = Math.max(0, Math.min(100, base + (signals.hasContact ? 20 : -10)));
    const loadSpeed = Math.max(0, Math.min(100, base + (Math.random() - 0.5) * 40));
    const mobileOpt = Math.max(0, Math.min(100, base + (signals.hasHeadings ? 10 : -10)));
    const overall = Math.round((metaGeo*0.2 + localContent*0.18 + structuredData*0.16 + contactInfo*0.15 + loadSpeed*0.16 + mobileOpt*0.15));
    return {
        overallScore: Math.round(overall/1),
        metrics: { metaGeo: Math.round(metaGeo), localContent: Math.round(localContent), structuredData: Math.round(structuredData), contactInfo: Math.round(contactInfo), loadSpeed: Math.round(loadSpeed), mobileOpt: Math.round(mobileOpt) }
    };
}

function classifyLLM(signals) {
    let score = 50;
    if (signals.contentLength > 800) score += 10;
    if (signals.hasHeadings) score += 10;
    if (signals.mentionsStructured) score += 15;
    if (signals.hasContact) score += 5;
    if (!signals.hasLocations) score -= 5;
    score = Math.max(0, Math.min(100, score));
    const flags = {
        needsStructured: !signals.mentionsStructured,
        needsHeadings: !signals.hasHeadings,
        needsLocalMentions: !signals.hasLocations,
        needsContact: !signals.hasContact,
        needsContentDepth: signals.contentLength < 800
    };
    return { score, flags };
}

