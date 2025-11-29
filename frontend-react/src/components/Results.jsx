import { useEffect, useRef } from 'react';
import OverallScore from './OverallScore';
import AIModels from './AIModels';
import Categories from './Categories';
import Recommendations from './Recommendations';

export default function Results({ url, analysis, onClose, onNewAnalysis }) {
    const resultsRef = useRef(null);

    useEffect(() => {
        // Прокрутка к результатам
        if (resultsRef.current) {
            resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, []);

    if (!analysis || !analysis.usedML) {
        return null;
    }

    return (
        <div ref={resultsRef} id="resultsContainer" className="results-container">
            <OverallScore analysis={analysis} />
            
            {analysis.ai_analysis && (
                <AIModels aiAnalysis={analysis.ai_analysis} />
            )}
            
            {analysis.categories && (
                <Categories categories={analysis.categories} />
            )}
            
            <Recommendations recommendations={analysis.recommendations || []} />
            
            <button className="btn-close" onClick={onClose}>✕</button>
            <button className="btn btn-secondary btn-block" onClick={onNewAnalysis}>
                Проверить другой сайт
            </button>
        </div>
    );
}

