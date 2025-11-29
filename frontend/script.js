// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle?.querySelector('.theme-icon');

// Функция для переключения темы
function toggleTheme() {
    const body = document.body;
    const isDark = body.classList.contains('light-theme');
    
    if (isDark) {
        // Переключаем на темную тему
        body.classList.remove('light-theme');
        localStorage.setItem('theme', 'dark');
        if (themeIcon) themeIcon.textContent = '🌙';
    } else {
        // Переключаем на светлую тему
        body.classList.add('light-theme');
        localStorage.setItem('theme', 'light');
        if (themeIcon) themeIcon.textContent = '☀️';
    }
}

// Инициализация темы при загрузке
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const body = document.body;
    
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
        if (themeIcon) themeIcon.textContent = '☀️';
    } else {
        body.classList.remove('light-theme');
        if (themeIcon) themeIcon.textContent = '🌙';
    }
}

// Инициализируем тему при загрузке
initTheme();

// Обработчик клика на кнопку переключения темы
if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}

// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll <= 0) {
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.15)';
    }
    
    lastScroll = currentScroll;
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.3,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements (disabled - sections removed)
// const elementsToAnimate = document.querySelectorAll('.step-card, .criteria-card');
// elementsToAnimate.forEach(el => {
//     el.style.opacity = '0';
//     el.style.transform = 'translateY(50px)';
//     el.style.transition = 'all 0.6s ease';
//     observer.observe(el);
// });

// GEO Analyzer Logic
const analyzerForm = document.getElementById('analyzerForm');
const siteUrlInput = document.getElementById('siteUrl');
const loadingAnimation = document.getElementById('loadingAnimation');
const resultsContainer = document.getElementById('resultsContainer');
const closeResultsBtn = document.getElementById('closeResults');
const newAnalysisBtn = document.getElementById('newAnalysis');

// Form submission
if (analyzerForm) {
    analyzerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const url = siteUrlInput.value.trim();
        
        // Validate URL
        if (!isValidUrl(url)) {
            alert('Пожалуйста, введите корректный URL (например: https://example.com)');
            return;
        }
        
        // Hide form and show loading
        document.querySelector('.analyzer-form-container').style.display = 'none';
        loadingAnimation.style.display = 'block';
        
        // Запускаем анимацию совы (переключение между anim_sov.webp и anim_sov2.webp)
        startOwlAnimation();
        
        // Simulate analysis
        await performAnalysis(url);
        
        // Останавливаем анимацию совы
        stopOwlAnimation();
    });
}

function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// Таймер для отслеживания времени анализа
let analysisStartTime = null;
let countdownTimer = null;
let analysisPhaseStartTime = null; // Время начала фазы анализа сайта
let loadingPhasesTime = 3.5; // ТОЧНОЕ время этапов загрузки (7 этапов * 500ms)
let estimatedAnalysisTime = 15; // Начальная оценка времени анализа сайта (будет корректироваться)
let currentPhase = 'loading'; // 'loading' или 'analysis'
let owlAnimationTimer = null; // Таймер для анимации совы
let currentOwlImage = 1; // Текущее изображение совы (1 или 2)

/**
 * Принцип работы обратного отсчета:
 * 
 * 1. ЭТАПЫ ЗАГРУЗКИ (точно известны):
 *    - 7 этапов по 500ms = 3.5 секунды
 *    - Каждый этап уменьшает обратный отсчет на 0.5 секунды
 *    - Обратный отсчет: начальное_время - (этап * 0.5)
 * 
 * 2. ФАЗА АНАЛИЗА САЙТА (динамическая оценка):
 *    - Начальная оценка: 15 секунд
 *    - Отслеживаем прошедшее время с начала фазы анализа
 *    - Корректируем оценку: если прошло больше времени, чем ожидалось, 
 *      увеличиваем оценку оставшегося времени
 * 
 * 3. ОБРАТНЫЙ ОТСЧЕТ:
 *    - Во время загрузки: начальное_время - прошедшее_время_загрузки
 *    - Во время анализа: оставшееся_время_анализа (динамически корректируется)
 */

function updateCountdown() {
    const countdownTextEl = document.getElementById('countdownText');
    if (!countdownTextEl || !analysisStartTime) return;
    
    const elapsed = (Date.now() - analysisStartTime) / 1000;
    
    if (currentPhase === 'loading') {
        // Во время этапов загрузки: точно знаем оставшееся время
        const remainingLoadingTime = Math.max(0, loadingPhasesTime - elapsed);
        const estimatedTotal = loadingPhasesTime + estimatedAnalysisTime;
        const remainingTime = Math.max(0, Math.ceil(remainingLoadingTime + estimatedAnalysisTime));
        
        if (remainingTime > 0) {
            countdownTextEl.innerHTML = `⏱️ Примерное время до завершения: <span id="countdownValue">${remainingTime}</span> сек`;
        } else {
            countdownTextEl.textContent = '⏱️ Результат будет через мгновение';
        }
    } else if (currentPhase === 'analysis' && analysisPhaseStartTime) {
        // Во время анализа: динамически корректируем на основе прошедшего времени
        const analysisElapsed = (Date.now() - analysisPhaseStartTime) / 1000;
        
        // Если прошло больше времени, чем ожидалось, увеличиваем оценку
        if (analysisElapsed > estimatedAnalysisTime * 0.8) {
            // Если прошло >80% от ожидаемого времени, увеличиваем оценку на 50%
            estimatedAnalysisTime = analysisElapsed * 1.5;
        }
        
        const remainingAnalysisTime = Math.max(0, estimatedAnalysisTime - analysisElapsed);
        const remainingTime = Math.max(0, Math.ceil(remainingAnalysisTime));
        
        if (remainingTime > 0) {
            countdownTextEl.innerHTML = `⏱️ Примерное время до завершения: <span id="countdownValue">${remainingTime}</span> сек`;
        } else {
            countdownTextEl.textContent = '⏱️ Результат будет через мгновение';
        }
    }
}

function startAnalysisTimer() {
    analysisStartTime = Date.now();
    currentPhase = 'loading';
    analysisPhaseStartTime = null;
    
    // Начальная оценка: этапы загрузки (3.5 сек) + анализ (15 сек) = 18.5 сек
    const initialEstimate = loadingPhasesTime + estimatedAnalysisTime;
    
    const countdownTextEl = document.getElementById('countdownText');
    if (!countdownTextEl) return;
    
    countdownTextEl.innerHTML = `⏱️ Примерное время до завершения: <span id="countdownValue">${Math.ceil(initialEstimate)}</span> сек`;
    
    // Обновляем обратный отсчет каждую секунду
    countdownTimer = setInterval(() => {
        updateCountdown();
    }, 1000);
}

function startAnalysisPhase() {
    // Переход к фазе анализа сайта
    currentPhase = 'analysis';
    analysisPhaseStartTime = Date.now();
    
    // Обновляем обратный отсчет для фазы анализа
    updateCountdown();
}

function stopAnalysisTimer() {
    // Останавливаем обратный отсчет
    if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }
    
    if (analysisStartTime) {
        const elapsed = Math.floor((Date.now() - analysisStartTime) / 1000);
        analysisStartTime = null;
        return elapsed;
    }
    return 0;
}

// Функция для запуска анимации совы (переключение между anim_sov.webp и anim_sov2.webp)
function startOwlAnimation() {
    const owlImage = document.getElementById('loadingOwlImage');
    if (!owlImage) return;
    
    // Устанавливаем первое изображение
    owlImage.src = 'assets/anim_sov.webp';
    currentOwlImage = 1;
    
    // Переключаем изображения каждые 6 секунд
    owlAnimationTimer = setInterval(() => {
        if (currentOwlImage === 1) {
            owlImage.src = 'assets/anim_sov2.webp';
            currentOwlImage = 2;
        } else {
            owlImage.src = 'assets/anim_sov.webp';
            currentOwlImage = 1;
        }
    }, 6000);
}

// Функция для остановки анимации совы
function stopOwlAnimation() {
    if (owlAnimationTimer) {
        clearInterval(owlAnimationTimer);
        owlAnimationTimer = null;
    }
    // Возвращаем обычное изображение
    const owlImage = document.getElementById('loadingOwlImage');
    if (owlImage) {
        owlImage.src = 'assets/owl.png';
    }
}

async function performAnalysis(url) {
    // Запускаем таймер и обратный отсчет
    startAnalysisTimer();
    
    const loadingTexts = [
        'Проверка мета-тегов GEO...',
        'Анализ локального контента...',
        'Проверка структурированных данных...',
        'Оценка контактной информации...',
        'Измерение скорости загрузки...',
        'Проверка мобильной оптимизации...',
        'Оценка LLM-готовности контента...'
    ];
    const loadingTextEl = document.getElementById('loadingText');
    const loadingProgress = document.getElementById('loadingProgress');
    
    // ЭТАПЫ ЗАГРУЗКИ (точно известны: 7 этапов * 500ms = 3.5 секунды)
    const loadingPhasesCount = loadingTexts.length;
    const phaseDuration = 500; // Длительность каждого этапа в миллисекундах
    
    for (let i = 0; i < loadingPhasesCount; i++) {
        loadingTextEl.textContent = loadingTexts[i];
        const progress = (i + 1) / loadingPhasesCount;
        loadingProgress.style.width = `${progress * 100}%`;
        
        // Обратный отсчет обновляется автоматически через updateCountdown()
        // Каждый этап уменьшает оставшееся время на 0.5 секунды
        
        await sleep(phaseDuration);
    }
    
    // АНАЛИЗ САЙТА начинается - переходим к фазе анализа
    loadingTextEl.textContent = 'Анализ сайта с помощью ML и AI...';
    startAnalysisPhase(); // Переключаемся на динамический отсчет для фазы анализа
    
    // Анализ сайта (время неизвестно заранее, отслеживается динамически)
    const analysis = await analyzeSite(url);
    
    // Останавливаем таймер и получаем итоговое время
    const elapsedTime = stopAnalysisTimer();
    
    loadingAnimation.style.display = 'none';
    
    // Проверяем на ошибку
    if (analysis.error) {
        displayError(url, analysis.message);
    } else {
        // Передаем время анализа в результаты
        analysis.analysisTime = elapsedTime;
        displayResults(url, analysis.results, analysis);
    }
}

async function analyzeSite(url) {
    // ПОПЫТКА 1: ML API (приоритет!)
    try {
        console.log('🤖 Пробую ML API...');
        const mlRes = await fetch('http://localhost:5000/api/ml-analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });
        
        if (mlRes.ok) {
            const data = await mlRes.json();
            console.log('✅ ML API успешно:', data);
            console.log('📊 Количество рекомендаций:', data.recommendations?.length || 0);
            console.log('📊 Категории получены:', data.categories ? 'Да' : 'Нет');
            if (data.categories) {
                console.log('📊 Детали категорий:', Object.keys(data.categories).map(key => {
                    const cat = data.categories[key];
                    return `${key}: ${cat.name} (details: ${cat.details?.length || 0})`;
                }));
            }
            
            // Проверяем AI анализ
            console.log('🤖 AI анализ получен:', data.ai_analysis !== null && data.ai_analysis !== undefined ? 'Да' : 'Нет');
            console.log('🤖 AI анализ значение:', data.ai_analysis);
            console.log('🤖 AI анализ тип:', typeof data.ai_analysis);
            
            if (data.ai_analysis !== null && data.ai_analysis !== undefined) {
                console.log('🤖 AI анализ детали:', {
                    overall_score: data.ai_analysis.overall_score,
                    model: data.ai_analysis.model || 'gpt-oss-20b',
                    has_criteria: !!data.ai_analysis.criteria_scores,
                    keys: Object.keys(data.ai_analysis)
                });
            } else {
                console.warn('⚠️ AI анализ отсутствует в ответе API (null или undefined)');
                console.warn('💡 Проверьте логи Backend API на наличие ошибок AI анализа');
            }
            
            return { 
                results: { overallScore: data.score, metrics: {} }, 
                llm: null, 
                recommendations: data.recommendations || [],
                mlScore: data.score,
                mlPrediction: data.prediction,
                mlConfidence: data.confidence,
                categories: data.categories || null,  // ← ДОБАВЛЕНО: передаем категории!
                ai_analysis: data.ai_analysis || null,  // ← ДОБАВЛЕНО: AI анализ
                usedML: true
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
        console.log('💡 Убедитесь, что Backend API запущен:');
        console.log('   1. Откройте backend\\scripts\\run_api.bat');
        console.log('   2. Или запустите start_all.bat для запуска всех сервисов');
        return {
            error: true,
            message: 'Backend API недоступен. Убедитесь, что Flask сервер запущен на http://localhost:5000. Запустите backend\\scripts\\run_api.bat'
        };
    }
    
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
    
    // Проверяем что сайт загрузился и имеет минимальное содержимое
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

function displayError(url, message) {
    // Останавливаем таймер при ошибке
    stopAnalysisTimer();
    // Останавливаем анимацию совы при ошибке
    stopOwlAnimation();
    
    const errorContainer = document.getElementById('errorContainer');
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.textContent = message;
    errorContainer.style.display = 'block';
    errorContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Функция для обновления совы в навигации и hero section в зависимости от баллов
function updateOwlImages(score) {
    let owlImagePath;
    
    if (score >= 70) {
        owlImagePath = 'assets/owl.png'; // Обычная сова
    } else if (score >= 30) {
        owlImagePath = 'assets/grustnaya sova-Photoroom.png'; // Грустная сова
    } else {
        owlImagePath = 'assets/angry-owl.png'; // Злая сова
    }
    
    // Обновляем сова в навигации
    const navLogo = document.querySelector('.nav-logo');
    if (navLogo) {
        navLogo.src = owlImagePath;
    }
    
    // Обновляем сова в hero section
    const owlMain = document.querySelector('.owl-main');
    if (owlMain) {
        owlMain.src = owlImagePath;
    }
    
    // Обновляем сова в футере
    const footerLogo = document.querySelector('.footer-logo');
    if (footerLogo) {
        footerLogo.src = owlImagePath;
    }
}

function displayResults(url, results, analysis) {
    const recsEl = document.getElementById('recommendationsList');
    const resultsContainer = document.getElementById('resultsContainer');
    const analyzedUrlEl = document.getElementById('analyzedUrl');
    
    // Устанавливаем URL
    if (analyzedUrlEl) {
        analyzedUrlEl.textContent = url;
    }
    
    // Очищаем предыдущие результаты
    recsEl.innerHTML = '';
    
    // Если это ML результаты
    if (analysis && analysis.usedML) {
        console.log('📋 Отображаю ML результаты:', analysis);
        
        // === 1. ОБЩИЙ ИТОГ (БОЛЬШОЙ БЛОК) ===
        displayOverallScore(analysis);
        
        // Обновляем сову в навигации и hero section в зависимости от баллов
        const score = Math.round(analysis.mlScore);
        updateOwlImages(score);
        
        // === 2. AI АНАЛИЗ (ПОСЛЕ ОБЩЕГО КОНТЕЙНЕРА) ===
        console.log('🔍 Проверяю AI анализ:', {
            exists: !!analysis.ai_analysis,
            type: typeof analysis.ai_analysis,
            value: analysis.ai_analysis
        });
        
        if (analysis.ai_analysis) {
            // Новый формат: ai_analysis.models - массив результатов от всех моделей
            const models = analysis.ai_analysis.models || [];
            
            if (models.length > 0) {
                console.log(`🤖 Отображаю AI анализ от ${models.length} моделей:`, models);
                console.log(`📊 Детали моделей:`, models.map(m => `${m.display_name}: ${m.overall_score}%`));
                
                // Проверяем, все ли 4 модели получены
                if (models.length < 4) {
                    console.warn(`⚠️ Получено только ${models.length} из 4 моделей. Возможно, некоторые модели недоступны.`);
                    console.warn(`   Ожидаемые модели: Llama 3.3, Mixtral, GPT, Qwen`);
                    console.warn(`   Полученные модели:`, models.map(m => m.display_name).join(', '));
                }
                
                // Результаты уже отсортированы по убыванию в backend
                displayAllAIModels(models);
            } else {
                // Старый формат (для обратной совместимости)
                const aiScore = analysis.ai_analysis.overall_score || 
                              analysis.ai_analysis.overallScore || 
                              (typeof analysis.ai_analysis === 'object' && 'overall_score' in analysis.ai_analysis ? analysis.ai_analysis.overall_score : null);
                
                if (aiScore !== null && aiScore !== undefined) {
                    console.log('🤖 Отображаю AI анализ (старый формат):', analysis.ai_analysis);
                    const normalizedAI = {
                        overall_score: aiScore,
                        display_name: analysis.ai_analysis.display_name || 'GPT',
                        model: analysis.ai_analysis.model || 'gpt-oss-20b',
                        criteria_scores: analysis.ai_analysis.criteria_scores || {},
                        recommendations: analysis.ai_analysis.recommendations || []
                    };
                    displayAIAnalysis(normalizedAI);
                } else {
                    console.warn('⚠️ AI анализ есть, но overall_score не найден:', analysis.ai_analysis);
                }
            }
        } else {
            console.warn('⚠️ AI анализ отсутствует в ответе');
        }
        
        // === 3. КАТЕГОРИИ ===
        if (analysis.categories) {
            console.log('📊 Отображаю категории:', analysis.categories);
            // Проверяем наличие деталей
            Object.keys(analysis.categories).forEach(key => {
                const cat = analysis.categories[key];
                console.log(`  ${key}: ${cat.name}, details: ${cat.details?.length || 0} параметров`);
            });
            displayCategories(analysis.categories);
        } else {
            console.warn('⚠️ Категории не получены из API!');
        }
        
        // === 4. РЕКОМЕНДАЦИИ ===
        // Отображаем рекомендации
        if (Array.isArray(analysis.recommendations) && analysis.recommendations.length > 0) {
            analysis.recommendations.forEach(rec => {
                const li = document.createElement('li');
                // Если рекомендация - объект с текстом
                if (typeof rec === 'object' && rec.text) {
                    li.textContent = rec.text;
                } else {
                    li.textContent = rec;
                }
                li.style.animation = 'fadeInUp 0.5s ease';
                recsEl.appendChild(li);
            });
        } else {
            // Если рекомендаций нет
            const li = document.createElement('li');
            li.textContent = '🎉 Отличная GEO-оптимизация! Серьезных проблем не обнаружено.';
            li.style.cssText = 'color: #28a745; font-weight: 600;';
            recsEl.appendChild(li);
        }
    } else {
        // Старый метод генерации рекомендаций
        generateRecommendations(results, analysis?.llm || null);
    }
    
    resultsContainer.style.display = 'block';
    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function displayOverallScore(analysis) {
    const overallScoreValue = document.getElementById('overallScoreValue');
    const overallTitle = document.getElementById('overallTitle');
    const overallDescription = document.getElementById('overallDescription');
    const mlBadge = document.getElementById('mlBadge');
    const overallScoreCircle = document.getElementById('overallScoreCircle');
    const overallResult = document.getElementById('overallResult');
    
    const score = Math.round(analysis.mlScore);
    const prediction = analysis.mlPrediction;
    const confidence = Math.round(analysis.mlConfidence);
    
    // Удаляем старое изображение совы, если есть (любое)
    const existingOwl = overallResult.querySelector('.sad-owl-image, .happy-owl-image');
    if (existingOwl) {
        existingOwl.remove();
    }
    
    // Анимация счетчика
    animateCounter(overallScoreValue, 0, score, 1500);
    
    // Заголовок и описание в зависимости от оценки
    if (score >= 80) {
        overallTitle.textContent = 'Отлично! Сайт хорошо оптимизирован для LLM';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle excellent';
        
        // Добавляем изображение обычной совы при хороших баллах (>= 70)
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/owl.png';
        owlImage.alt = 'Сова';
        owlImage.className = 'happy-owl-image';
        owlImage.style.cssText = `
            width: 80px;
            height: 80px;
            object-fit: contain;
            position: absolute;
            right: -40px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease;
            z-index: 10;
        `;
        overallScoreCircle.style.position = 'relative';
        overallScoreCircle.appendChild(owlImage);
    } else if (score >= 60) {
        overallTitle.textContent = 'Хорошо! Есть пространство для улучшений';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle good';
        
        // Добавляем изображение обычной совы при хороших баллах (>= 70)
        if (score >= 70) {
            const owlImage = document.createElement('img');
            owlImage.src = 'assets/owl.png';
            owlImage.alt = 'Сова';
            owlImage.className = 'happy-owl-image';
            owlImage.style.cssText = `
                width: 80px;
                height: 80px;
                object-fit: contain;
                position: absolute;
                right: -40px;
                top: 50%;
                transform: translateY(-50%);
                animation: fadeInUp 0.6s ease;
                z-index: 10;
            `;
            overallScoreCircle.style.position = 'relative';
            overallScoreCircle.appendChild(owlImage);
        }
        overallTitle.textContent = 'Хорошо! Есть пространство для улучшений';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle good';
    } else if (score >= 40) {
        overallTitle.textContent = 'Средне. Требуются улучшения';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle medium';
    } else if (score >= 30) {
        overallTitle.textContent = 'Требуется существенная оптимизация';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle poor';
        
        // Добавляем изображение грустной совы при баллах от 30 до 69
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/grustnaya sova-Photoroom.png';
        owlImage.alt = 'Грустная сова';
        owlImage.className = 'sad-owl-image';
        owlImage.style.cssText = `
            width: 80px;
            height: 80px;
            object-fit: contain;
            position: absolute;
            right: -40px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease;
            z-index: 10;
        `;
        overallScoreCircle.style.position = 'relative';
        overallScoreCircle.appendChild(owlImage);
    } else {
        overallTitle.textContent = 'Требуется существенная оптимизация';
        overallTitle.style.color = 'white';
        overallScoreCircle.className = 'overall-score-circle poor';
        
        // Добавляем изображение злой совы при очень низких баллах (< 30)
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/злая_сова-removebg-preview(1).png';
        owlImage.alt = 'Злая сова';
        owlImage.className = 'angry-owl-image';
        owlImage.style.cssText = `
            width: 80px;
            height: 80px;
            object-fit: contain;
            position: absolute;
            right: -40px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease;
            z-index: 10;
        `;
        overallScoreCircle.style.position = 'relative';
        overallScoreCircle.appendChild(owlImage);
    }
    
    // Убираем описание (текст "GEO-оценка для генеративных AI...")
    overallDescription.textContent = '';
    
    // ML Badge
    const analysisTime = analysis.analysisTime || 0;
    const timeText = analysisTime > 0 ? ` | Время анализа: ${analysisTime} сек` : '';
    
    mlBadge.innerHTML = `
        <div style="
            background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            display: inline-block;
            margin-top: 10px;
            font-size: 13px;
            font-weight: 600;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
        ">
            🤖 Анализ с помощью Machine Learning<br>
            <small style="opacity:0.9; font-size: 12px;">
                Уверенность модели: ${confidence}%${timeText}
            </small>
        </div>
    `;
}

function displayCategories(categories) {
    const categoriesGrid = document.getElementById('categoriesGrid');
    categoriesGrid.innerHTML = '';
    
    // Порядок отображения категорий
    const categoryOrder = ['schema', 'html', 'content', 'media', 'navigation', 'seo'];
    
    categoryOrder.forEach(key => {
        const category = categories[key];
        if (!category) return;
        
        const categoryCard = document.createElement('div');
        categoryCard.className = `category-card ${category.status}`;
        
        // Генерируем детали (если есть)
        let detailsHTML = '';
        if (category.details && category.details.length > 0) {
            detailsHTML = '<div class="category-details">';
            category.details.forEach(detail => {
                const statusIcon = detail.status === 'excellent' ? '✅' : 
                                  (detail.status === 'good' ? '👍' : 
                                  (detail.status === 'medium' ? '⚠️' : '❌'));
                
                detailsHTML += `
                    <div class="detail-item ${detail.status}">
                        <div class="detail-header">
                            <span class="detail-name">${statusIcon} ${detail.name}</span>
                            <span class="detail-percent">${detail.percent}%</span>
                        </div>
                        <div class="detail-progress-bar">
                            <div class="detail-progress-fill ${detail.status}" style="width: 0%" data-target="${detail.percent}"></div>
                        </div>
                        <div class="detail-tip">${detail.tip}</div>
                    </div>
                `;
            });
            detailsHTML += '</div>';
        }
        
        categoryCard.innerHTML = `
            <div class="category-header">
                <span class="category-icon">${category.icon}</span>
                <h4 class="category-name">${category.name}</h4>
            </div>
            <div class="category-score-container">
                <div class="category-progress-bar">
                    <div class="category-progress-fill ${category.status}" 
                         style="width: 0%" 
                         data-target="${category.score}">
                    </div>
                </div>
                <span class="category-score-text">${category.score}%</span>
            </div>
            <p class="category-description">${category.description}</p>
            <div class="category-status-badge ${category.status}">
                ${getStatusText(category.status)}
            </div>
            ${detailsHTML}
        `;
        
        categoriesGrid.appendChild(categoryCard);
        
        // Анимация прогресс-бара категории
        setTimeout(() => {
            const progressFill = categoryCard.querySelector('.category-progress-fill');
            progressFill.style.width = category.score + '%';
            
            // Анимация прогресс-баров деталей
            const detailProgressFills = categoryCard.querySelectorAll('.detail-progress-fill');
            detailProgressFills.forEach((fill, index) => {
                setTimeout(() => {
                    const target = fill.getAttribute('data-target');
                    fill.style.width = target + '%';
                }, 100 + (index * 100)); // Каждый с задержкой
            });
        }, 100);
    });
}

// Функция для определения цвета круга в зависимости от оценки (как у ML классификатора)
function getScoreCircleColor(score) {
    if (score >= 80) {
        return 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'; // excellent - зеленый
    } else if (score >= 60) {
        return 'linear-gradient(135deg, #17a2b8 0%, #20c997 100%)'; // good - голубой
    } else if (score >= 40) {
        return 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'; // medium - желтый/оранжевый
    } else {
        return 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)'; // poor - красный
    }
}

function displayAllAIModels(models) {
    const overallResult = document.getElementById('overallResult');
    if (!overallResult) return;
    
    // Удаляем старые AI контейнеры
    const existingContainers = overallResult.parentNode.querySelectorAll('.ai-result');
    existingContainers.forEach(container => container.remove());
    
    // Создаем контейнер для всех AI моделей
    const aiModelsContainer = document.createElement('div');
    aiModelsContainer.className = 'ai-models-container';
    aiModelsContainer.style.cssText = `
        margin: 20px 0;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 12px;
    `;
    
    // Создаем сегмент для каждой модели (уже отсортированы по убыванию)
    models.forEach((modelResult, index) => {
        const modelName = modelResult.display_name || 'Unknown';
        const aiScore = Math.round(modelResult.overall_score || 0);
        const circleColor = getScoreCircleColor(aiScore);
        
        // Создаем контейнер в стиле ML классификатора (компактный)
        const aiResult = document.createElement('div');
        aiResult.className = 'ai-result overall-result';
        aiResult.style.cssText = `
            background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
            border-radius: 12px;
            padding: 1rem 1.25rem;
            margin-bottom: 0;
            display: flex;
            align-items: center;
            gap: 1rem;
            color: white;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
            animation: fadeInUp 0.6s ease;
            animation-delay: ${index * 0.1}s;
        `;
        
        // Круг с процентом (компактный, с цветом в зависимости от оценки)
        const scoreCircle = document.createElement('div');
        scoreCircle.className = 'overall-score-circle';
        scoreCircle.style.cssText = `
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: ${circleColor};
            backdrop-filter: blur(10px);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            border: 3px solid rgba(255, 255, 255, 0.5);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            flex-shrink: 0;
            position: relative;
        `;
        
        const scoreValue = document.createElement('div');
        scoreValue.className = 'score-value';
        scoreValue.style.cssText = `
            font-size: 1.8rem;
            font-weight: 800;
            line-height: 1;
            color: white;
            text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
        `;
        scoreValue.textContent = '0';
        
        // Анимация счетчика
        setTimeout(() => {
            animateCounter(scoreValue, 0, aiScore, 1000);
        }, index * 100 + 200);
        
        const scoreLabel = document.createElement('div');
        scoreLabel.className = 'score-label';
        scoreLabel.style.cssText = `
            font-size: 0.7rem;
            font-weight: 600;
            opacity: 0.9;
            margin-top: 0.2rem;
            color: white;
        `;
        scoreLabel.textContent = 'из 100';
        
        scoreCircle.appendChild(scoreValue);
        scoreCircle.appendChild(scoreLabel);
        
                // Добавляем изображение обычной совы при хороших баллах (>= 70)
        if (aiScore >= 70) {
            const owlImage = document.createElement('img');
            owlImage.src = 'assets/owl.png';
            owlImage.alt = 'Сова';
            owlImage.className = 'happy-owl-image';
            owlImage.style.cssText = `
                width: 50px;
                height: 50px;
                object-fit: contain;
                position: absolute;
                right: -25px;
                top: 50%;
                transform: translateY(-50%);
                animation: fadeInUp 0.6s ease ${index * 0.1 + 0.3}s;
                z-index: 10;
            `;
            scoreCircle.appendChild(owlImage);
        }
        // Добавляем изображение грустной совы при баллах от 30 до 69
        else if (aiScore >= 30 && aiScore < 70) {
            const owlImage = document.createElement('img');
            owlImage.src = 'assets/grustnaya sova-Photoroom.png';
            owlImage.alt = 'Грустная сова';
            owlImage.className = 'sad-owl-image';
            owlImage.style.cssText = `
                width: 50px;
                height: 50px;
                object-fit: contain;
                position: absolute;
                right: -25px;
                top: 50%;
                transform: translateY(-50%);
                animation: fadeInUp 0.6s ease ${index * 0.1 + 0.3}s;
                z-index: 10;
            `;
            scoreCircle.appendChild(owlImage);
        }
        // Добавляем изображение злой совы при очень низких баллах (< 30)
        else if (aiScore < 30) {
            const owlImage = document.createElement('img');
            owlImage.src = 'assets/angry-owl.png';
            owlImage.alt = 'Злая сова';
            owlImage.className = 'angry-owl-image';
            owlImage.style.cssText = `
                width: 50px;
                height: 50px;
                object-fit: contain;
                position: absolute;
                right: -25px;
                top: 50%;
                transform: translateY(-50%);
                animation: fadeInUp 0.6s ease ${index * 0.1 + 0.3}s;
                z-index: 10;
            `;
            scoreCircle.appendChild(owlImage);
        }
        
        // Информация справа (компактная)
        const aiInfo = document.createElement('div');
        aiInfo.className = 'overall-info';
        aiInfo.style.cssText = `flex: 1; min-width: 0;`;
        
        const aiTitle = document.createElement('h3');
        aiTitle.style.cssText = `
            font-size: 1.1rem;
            font-weight: 700;
            margin-bottom: 0;
            color: white;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        `;
        aiTitle.textContent = modelName;
        
        aiInfo.appendChild(aiTitle);
        
        aiResult.appendChild(scoreCircle);
        aiResult.appendChild(aiInfo);
        
        aiModelsContainer.appendChild(aiResult);
    });
    
    // Вставляем после общего контейнера (перед категориями)
    const categoriesSection = overallResult.parentNode.querySelector('.categories-section');
    if (categoriesSection) {
        overallResult.parentNode.insertBefore(aiModelsContainer, categoriesSection);
    } else {
        // Если секции категорий нет, вставляем после overallResult
        overallResult.parentNode.insertBefore(aiModelsContainer, overallResult.nextSibling);
    }
}

function displayAIAnalysis(aiAnalysis) {
    const overallResult = document.getElementById('overallResult');
    if (!overallResult) return;
    
    const aiScore = Math.round(aiAnalysis.overall_score || 0);
    const modelName = aiAnalysis.display_name || 'GPT';
    const circleColor = getScoreCircleColor(aiScore);
    
    // Удаляем старый AI контейнер, если он есть
    const existingAIContainer = overallResult.parentNode.querySelector('.ai-result');
    if (existingAIContainer) {
        existingAIContainer.remove();
    }
    
    // Создаем контейнер в стиле ML классификатора (уменьшенный)
    const aiResult = document.createElement('div');
    aiResult.className = 'ai-result overall-result';
    aiResult.style.cssText = `
        background: linear-gradient(135deg, #4a5568 0%, #2d3748 100%);
        border-radius: 15px;
        padding: 1.5rem 2rem;
        margin-bottom: 0;
        display: flex;
        align-items: center;
        gap: 2rem;
        color: white;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.4);
        animation: fadeInUp 0.6s ease;
    `;
    
    // Круг с процентом (уменьшенный, с цветом в зависимости от оценки)
    const scoreCircle = document.createElement('div');
    scoreCircle.className = 'overall-score-circle';
    scoreCircle.style.cssText = `
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: ${circleColor};
        backdrop-filter: blur(10px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border: 4px solid rgba(255, 255, 255, 0.5);
        box-shadow: 0 6px 25px rgba(0, 0, 0, 0.15);
        flex-shrink: 0;
        position: relative;
    `;
    
    const scoreValue = document.createElement('div');
    scoreValue.className = 'score-value';
    scoreValue.style.cssText = `
        font-size: 2.5rem;
        font-weight: 800;
        line-height: 1;
        color: white;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
    `;
    scoreValue.textContent = '0';
    
    // Анимация счетчика
    setTimeout(() => {
        animateCounter(scoreValue, 0, aiScore, 1000);
    }, 200);
    
    const scoreLabel = document.createElement('div');
    scoreLabel.className = 'score-label';
    scoreLabel.style.cssText = `
        font-size: 0.85rem;
        font-weight: 600;
        opacity: 0.9;
        margin-top: 0.3rem;
        color: white;
    `;
    scoreLabel.textContent = 'из 100';
    
    scoreCircle.appendChild(scoreValue);
    scoreCircle.appendChild(scoreLabel);
    
    // Добавляем изображение обычной совы при хороших баллах (>= 70)
    if (aiScore >= 70) {
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/owl.png';
        owlImage.alt = 'Сова';
        owlImage.className = 'happy-owl-image';
        owlImage.style.cssText = `
            width: 70px;
            height: 70px;
            object-fit: contain;
            position: absolute;
            right: -35px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease 0.3s;
            z-index: 10;
        `;
        scoreCircle.appendChild(owlImage);
    }
    // Добавляем изображение грустной совы при баллах от 30 до 69
    else if (aiScore >= 30 && aiScore < 70) {
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/grustnaya sova-Photoroom.png';
        owlImage.alt = 'Грустная сова';
        owlImage.className = 'sad-owl-image';
        owlImage.style.cssText = `
            width: 70px;
            height: 70px;
            object-fit: contain;
            position: absolute;
            right: -35px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease 0.3s;
            z-index: 10;
        `;
        scoreCircle.appendChild(owlImage);
    }
    // Добавляем изображение злой совы при очень низких баллах (< 30)
    else if (aiScore < 30) {
        const owlImage = document.createElement('img');
        owlImage.src = 'assets/angry-owl.png';
        owlImage.alt = 'Злая сова';
        owlImage.className = 'angry-owl-image';
        owlImage.style.cssText = `
            width: 70px;
            height: 70px;
            object-fit: contain;
            position: absolute;
            right: -35px;
            top: 50%;
            transform: translateY(-50%);
            animation: fadeInUp 0.6s ease 0.3s;
            z-index: 10;
        `;
        scoreCircle.appendChild(owlImage);
    }
    
    // Информация справа (уменьшенная)
    const aiInfo = document.createElement('div');
    aiInfo.className = 'overall-info';
    aiInfo.style.cssText = `flex: 1;`;
    
    const aiTitle = document.createElement('h3');
    aiTitle.style.cssText = `
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 0;
        color: white;
    `;
    aiTitle.textContent = modelName;
    
    aiInfo.appendChild(aiTitle);
    
    aiResult.appendChild(scoreCircle);
    aiResult.appendChild(aiInfo);
    
    // Вставляем после общего контейнера (перед категориями)
    const categoriesSection = overallResult.parentNode.querySelector('.categories-section');
    if (categoriesSection) {
        overallResult.parentNode.insertBefore(aiResult, categoriesSection);
    } else {
        // Если секции категорий нет, вставляем после overallResult
        overallResult.parentNode.insertBefore(aiResult, overallResult.nextSibling);
    }
}

function getStatusText(status) {
    const statusMap = {
        'excellent': '✅ Отлично',
        'good': '👍 Хорошо',
        'medium': '⚠️ Средне',
        'poor': '❌ Плохо'
    };
    return statusMap[status] || 'Н/Д';
}

function animateCounter(element, start, end, duration) {
    const range = end - start;
    const increment = range / (duration / 16); // 60 FPS
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 16);
}

// Оценка и метрики отключены: выводим только рекомендации

function generateRecommendations(results, llm) {
    const recommendationsList = document.getElementById('recommendationsList');
    recommendationsList.innerHTML = '';
    
    const recommendations = [];
    
    // Generate recommendations based on metrics
    if (results.metrics.metaGeo < 70) {
        recommendations.push('Добавьте мета-теги geo.region и geo.placename для указания географического расположения → Пример: <meta name="geo.region" content="RU-MOW">, <meta name="geo.placename" content="Москва">');
    }
    
    if (results.metrics.localContent < 70) {
        recommendations.push('Увеличьте количество локального контента: упоминайте города, районы и локальные достопримечательности → Включите город/район на главной и странице контактов, добавьте адрес в футер');
    }
    
    if (results.metrics.structuredData < 70) {
        recommendations.push('Внедрите Schema.org разметку LocalBusiness для улучшения видимости в поиске → JSON-LD: name, address, telephone, geo, openingHours');
    }
    
    if (results.metrics.contactInfo < 70) {
        recommendations.push('Добавьте или улучшите отображение контактной информации: адрес, телефон, карту → Разместите телефон/email в шапке и футере, добавьте отдельную страницу «Контакты»');
    }
    
    if (results.metrics.loadSpeed < 70) {
        recommendations.push('Оптимизируйте скорость загрузки сайта: сжимайте изображения, минифицируйте CSS/JS → Используйте WebP/AVIF, включите lazy-loading и HTTP кеширование');
    }
    
    if (results.metrics.mobileOpt < 70) {
        recommendations.push('Улучшите мобильную версию сайта: сделайте адаптивный дизайн, увеличьте размер кнопок → Проверьте meta viewport, делайте touch-элементы ≥44px, используйте медиазапросы');
    }
    
    

    if (llm) {
        if (llm.flags.needsStructured) {
            recommendations.push('Добавьте JSON-LD Schema.org для ключевых сущностей страницы → Используйте Organization/LocalBusiness в зависимости от типа сайта');
        }
        if (llm.flags.needsHeadings) {
            recommendations.push('Структурируйте контент заголовками H1–H3 и семантическими тегами → Одна H1 на страницу, H2 для разделов, H3 для деталей');
        }
        if (llm.flags.needsContentDepth) {
            recommendations.push('Увеличьте глубину контента: пояснения, определения, FAQ-блоки → Целевой объём основного текста >800 слов по теме');
        }
        if (llm.flags.needsLocalMentions) {
            recommendations.push('Добавьте локальные упоминания: города, районы, адреса → Укажите город/район в заголовках и текстах, добавьте карту');
        }
        if (llm.flags.needsContact) {
            recommendations.push('Уточните контакты: email, телефон, адрес, карта → Добавьте схему проезда и часы работы');
        }
        recommendations.push('Добавьте мета description и OpenGraph для понятных сниппетов → description 140–160 символов, og:title лаконичный, og:image 1200×630');
        recommendations.push('Проверьте наличие canonical, sitemap.xml и корректного robots.txt → canonical на основной URL, sitemap перечисляет ключевые страницы, robots не блокирует их');
        recommendations.push('Обеспечьте alt-тексты для изображений и aria-атрибуты в важных элементах → alt по делу, aria-label для интерактивных элементов');
    }
    
    // Display recommendations
    recommendations.forEach(rec => {
        const li = document.createElement('li');
        li.textContent = rec;
        li.style.animation = 'fadeInUp 0.5s ease';
        recommendationsList.appendChild(li);
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Функция для сброса совы к обычному состоянию
function resetOwlImages() {
    const defaultOwlPath = 'assets/owl.png';
    
    const navLogo = document.querySelector('.nav-logo');
    if (navLogo) {
        navLogo.src = defaultOwlPath;
    }
    
    const owlMain = document.querySelector('.owl-main');
    if (owlMain) {
        owlMain.src = defaultOwlPath;
    }
    
    const footerLogo = document.querySelector('.footer-logo');
    if (footerLogo) {
        footerLogo.src = defaultOwlPath;
    }
}

// Close results button
if (closeResultsBtn) {
    closeResultsBtn.addEventListener('click', () => {
        resultsContainer.style.display = 'none';
        document.querySelector('.analyzer-form-container').style.display = 'block';
        siteUrlInput.value = '';
        resetOwlImages(); // Сбрасываем сову к обычному состоянию
        document.querySelector('.analyzer-form-container').scrollIntoView({ behavior: 'smooth' });
    });
}

// New analysis button
if (newAnalysisBtn) {
    newAnalysisBtn.addEventListener('click', () => {
        resultsContainer.style.display = 'none';
        document.querySelector('.analyzer-form-container').style.display = 'block';
        siteUrlInput.value = '';
        resetOwlImages(); // Сбрасываем сову к обычному состоянию
        document.querySelector('.analyzer-form-container').scrollIntoView({ behavior: 'smooth' });
    });
}

// Error container buttons
const closeErrorBtn = document.getElementById('closeError');
const newAnalysisErrorBtn = document.getElementById('newAnalysisError');
const errorContainer = document.getElementById('errorContainer');

if (closeErrorBtn) {
    closeErrorBtn.addEventListener('click', () => {
        errorContainer.style.display = 'none';
        document.querySelector('.analyzer-form-container').style.display = 'block';
        siteUrlInput.value = '';
        resetOwlImages(); // Сбрасываем сову к обычному состоянию
        document.querySelector('.analyzer-form-container').scrollIntoView({ behavior: 'smooth' });
    });
}

if (newAnalysisErrorBtn) {
    newAnalysisErrorBtn.addEventListener('click', () => {
        errorContainer.style.display = 'none';
        document.querySelector('.analyzer-form-container').style.display = 'block';
        siteUrlInput.value = '';
        resetOwlImages(); // Сбрасываем сову к обычному состоянию
        document.querySelector('.analyzer-form-container').scrollIntoView({ behavior: 'smooth' });
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Parallax effect for hero section
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const heroImage = document.querySelector('.owl-main');
    const floatingElements = document.querySelectorAll('.floating-element');
    
    if (heroImage && scrolled < window.innerHeight) {
        heroImage.style.transform = `translateY(${scrolled * 0.3}px)`;
        
        floatingElements.forEach((element, index) => {
            element.style.transform = `translateY(${scrolled * (0.2 + index * 0.1)}px)`;
        });
    }
});

// Easter egg: Click on owl logo
const owlLogo = document.querySelector('.nav-logo');
let clickCount = 0;

if (owlLogo) {
    owlLogo.addEventListener('click', () => {
        clickCount++;
        owlLogo.style.transform = 'rotate(360deg) scale(1.2)';
        
        setTimeout(() => {
            owlLogo.style.transform = 'rotate(0deg) scale(1)';
        }, 500);
        
        if (clickCount === 5) {
            alert('Ух-ух! 🦉 Вы нашли секретный GEO-код! Вы настоящий мастер оптимизации!');
            clickCount = 0;
        }
    });
}

// Add active state to nav links based on scroll position
window.addEventListener('scroll', () => {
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
});

// Loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Demo button for testing
// Uncomment to add a quick test button
/*
document.addEventListener('DOMContentLoaded', () => {
    const demoBtn = document.createElement('button');
    demoBtn.textContent = 'Тест анализа';
    demoBtn.className = 'btn btn-primary';
    demoBtn.style.position = 'fixed';
    demoBtn.style.bottom = '20px';
    demoBtn.style.right = '20px';
    demoBtn.style.zIndex = '9999';
    demoBtn.onclick = () => {
        siteUrlInput.value = 'https://example.com';
        analyzerForm.dispatchEvent(new Event('submit'));
    };
    document.body.appendChild(demoBtn);
});
*/
