import { useState } from 'react';
import { isValidUrl } from '../utils/helpers';

export default function Analyzer({ onAnalyze, showForm = true }) {
    const [url, setUrl] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!isValidUrl(url.trim())) {
            alert('Пожалуйста, введите корректный URL (например: https://example.com)');
            return;
        }
        
        onAnalyze(url.trim());
    };

    if (!showForm) {
        return null;
    }

    return (
        <section id="analyzer" className="analyzer">
            <div className="container">
                <div className="section-header">
                    <h2 className="section-title">Анализатор GEO и LLM-готовности</h2>
                </div>
                
                <div className="analyzer-wrapper">
                    <div className="analyzer-form-container">
                        <form className="analyzer-form" onSubmit={handleSubmit}>
                            <div className="form-group-analyzer">
                                <label htmlFor="siteUrl" className="form-label">URL сайта для анализа</label>
                                <div className="input-wrapper">
                                    <span className="input-icon">🌐</span>
                                    <input 
                                        type="url" 
                                        id="siteUrl" 
                                        className="form-input-analyzer" 
                                        placeholder="https://example.com"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary btn-analyze">
                                <span className="btn-text">Анализировать сайт</span>
                                <span className="btn-icon">🔍</span>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}

