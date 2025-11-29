import { useEffect, useState } from 'react';
import { getScoreCircleColor, animateCounter } from '../utils/helpers';

export default function AIModels({ aiAnalysis }) {
    const models = aiAnalysis.models || [];
    
    if (models.length === 0) {
        // Старый формат (для обратной совместимости)
        const aiScore = aiAnalysis.overall_score || aiAnalysis.overallScore;
        if (aiScore !== null && aiScore !== undefined) {
            return <AIModelSingle model={{ overall_score: aiScore, display_name: aiAnalysis.display_name || 'GPT' }} />;
        }
        return null;
    }

    return (
        <div className="ai-models-container" style={{
            margin: '20px 0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '12px'
        }}>
            {models.map((model, index) => (
                <AIModelSingle key={model.model || index} model={model} index={index} />
            ))}
        </div>
    );
}

function AIModelSingle({ model, index = 0 }) {
    const [score, setScore] = useState(0);
    const modelName = model.display_name || 'Unknown';
    const aiScore = Math.round(model.overall_score || 0);
    const circleColor = getScoreCircleColor(aiScore);

    useEffect(() => {
        const cleanup = animateCounter(setScore, 0, aiScore, 1000);
        return cleanup;
    }, [aiScore]);

    return (
        <div 
            className="ai-result overall-result"
            style={{
                background: 'linear-gradient(135deg, #4a5568 0%, #2d3748 100%)',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                marginBottom: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                color: 'white',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
                animation: `fadeInUp 0.6s ease ${index * 0.1}s`
            }}
        >
            <div 
                className="overall-score-circle"
                style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: circleColor,
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '3px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                    flexShrink: 0,
                    position: 'relative'
                }}
            >
                <div 
                    className="score-value"
                    style={{
                        fontSize: '1.8rem',
                        fontWeight: '800',
                        lineHeight: 1,
                        color: 'white',
                        textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)'
                    }}
                >
                    {score}
                </div>
                <div 
                    className="score-label"
                    style={{
                        fontSize: '0.7rem',
                        fontWeight: '600',
                        opacity: 0.9,
                        marginTop: '0.2rem',
                        color: 'white'
                    }}
                >
                    из 100
                </div>
                {aiScore >= 70 && (
                    <img 
                        src="/assets/owl.png" 
                        alt="Сова" 
                        className="happy-owl-image"
                        style={{
                            width: '50px',
                            height: '50px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-25px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: `fadeInUp 0.6s ease ${index * 0.1 + 0.3}s`,
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
                {aiScore >= 30 && aiScore < 70 && (
                    <img 
                        src="/assets/grustnaya%20sova-Photoroom.png" 
                        alt="Грустная сова" 
                        className="sad-owl-image"
                        style={{
                            width: '50px',
                            height: '50px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-25px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: `fadeInUp 0.6s ease ${index * 0.1 + 0.3}s`,
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
                {aiScore < 30 && (
                    <img 
                        src="/assets/angry-owl.png" 
                        alt="Злая сова" 
                        className="angry-owl-image"
                        style={{
                            width: '50px',
                            height: '50px',
                            objectFit: 'contain',
                            position: 'absolute',
                            right: '-25px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            animation: `fadeInUp 0.6s ease ${index * 0.1 + 0.3}s`,
                            zIndex: 10,
                            pointerEvents: 'none'
                        }}
                    />
                )}
            </div>
            <div className="overall-info" style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{
                    fontSize: '1.1rem',
                    fontWeight: '700',
                    marginBottom: 0,
                    color: 'white',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                }}>
                    {modelName}
                </h3>
            </div>
        </div>
    );
}

