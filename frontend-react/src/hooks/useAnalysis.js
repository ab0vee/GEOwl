import { useState, useRef, useCallback } from 'react';
import { analyzeSite } from '../utils/api';
import { sleep } from '../utils/helpers';

/**
 * Хук для управления процессом анализа сайта
 */
export function useAnalysis() {
    const [loading, setLoading] = useState(false);
    const [loadingPhase, setLoadingPhase] = useState('');
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [countdown, setCountdown] = useState(25);
    const [error, setError] = useState(null);
    const [results, setResults] = useState(null);
    const [analysisTime, setAnalysisTime] = useState(0);
    
    const analysisStartTimeRef = useRef(null);
    const countdownTimerRef = useRef(null);
    const analysisPhaseStartTimeRef = useRef(null);
    const currentPhaseRef = useRef('loading');
    
    const loadingPhasesTime = 3.5; // 7 этапов * 500ms
    const estimatedAnalysisTime = 15;
    
    const updateCountdown = useCallback(() => {
        if (!analysisStartTimeRef.current) return;
        
        const elapsed = (Date.now() - analysisStartTimeRef.current) / 1000;
        
        if (currentPhaseRef.current === 'loading') {
            const remainingLoadingTime = Math.max(0, loadingPhasesTime - elapsed);
            const remainingTime = Math.max(0, Math.ceil(remainingLoadingTime + estimatedAnalysisTime));
            setCountdown(remainingTime > 0 ? remainingTime : 0);
        } else if (currentPhaseRef.current === 'analysis' && analysisPhaseStartTimeRef.current) {
            const analysisElapsed = (Date.now() - analysisPhaseStartTimeRef.current) / 1000;
            const remainingAnalysisTime = Math.max(0, estimatedAnalysisTime - analysisElapsed);
            setCountdown(Math.max(0, Math.ceil(remainingAnalysisTime)));
        }
    }, []);
    
    const startAnalysisTimer = useCallback(() => {
        analysisStartTimeRef.current = Date.now();
        currentPhaseRef.current = 'loading';
        analysisPhaseStartTimeRef.current = null;
        setCountdown(Math.ceil(loadingPhasesTime + estimatedAnalysisTime));
        
        countdownTimerRef.current = setInterval(() => {
            updateCountdown();
        }, 1000);
    }, [updateCountdown]);
    
    const startAnalysisPhase = useCallback(() => {
        currentPhaseRef.current = 'analysis';
        analysisPhaseStartTimeRef.current = Date.now();
        updateCountdown();
    }, [updateCountdown]);
    
    const stopAnalysisTimer = useCallback(() => {
        if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
        }
        
        if (analysisStartTimeRef.current) {
            const elapsed = Math.floor((Date.now() - analysisStartTimeRef.current) / 1000);
            analysisStartTimeRef.current = null;
            return elapsed;
        }
        return 0;
    }, []);
    
    const performAnalysis = useCallback(async (url) => {
        setLoading(true);
        setError(null);
        setResults(null);
        setLoadingProgress(0);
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
        
        const loadingPhasesCount = loadingTexts.length;
        const phaseDuration = 500;
        
        // Этапы загрузки
        for (let i = 0; i < loadingPhasesCount; i++) {
            setLoadingPhase(loadingTexts[i]);
            const progress = (i + 1) / loadingPhasesCount;
            setLoadingProgress(progress * 100);
            await sleep(phaseDuration);
        }
        
        // Анализ сайта
        setLoadingPhase('Анализ сайта с помощью ML и AI...');
        startAnalysisPhase();
        
        const analysis = await analyzeSite(url);
        const elapsedTime = stopAnalysisTimer();
        
        setLoading(false);
        
        if (analysis.error) {
            // Обработка ошибок авторизации и недостатка токенов
            if (analysis.requiresAuth) {
                setError(`${analysis.message} Пожалуйста, войдите в систему для использования анализатора.`);
            } else if (analysis.insufficientTokens) {
                setError(`${analysis.message} Обновите подписку для получения дополнительных токенов.`);
            } else {
                setError(analysis.message);
            }
        } else {
            analysis.analysisTime = elapsedTime;
            setAnalysisTime(elapsedTime);
            setResults({ url, analysis });
        }
    }, [startAnalysisTimer, startAnalysisPhase, stopAnalysisTimer]);
    
    const reset = useCallback(() => {
        setLoading(false);
        setError(null);
        setResults(null);
        setLoadingPhase('');
        setLoadingProgress(0);
        setCountdown(25);
        setAnalysisTime(0);
        stopAnalysisTimer();
    }, [stopAnalysisTimer]);
    
    return {
        loading,
        loadingPhase,
        loadingProgress,
        countdown,
        error,
        results,
        analysisTime,
        performAnalysis,
        reset
    };
}

