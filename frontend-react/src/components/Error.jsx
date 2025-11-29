export default function Error({ message, onClose, onNewAnalysis }) {
    return (
        <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h3>Сайт недоступен</h3>
            <p className="error-message">{message}</p>
            <button className="btn-close" onClick={onClose}>✕</button>
            <button className="btn btn-primary btn-block" onClick={onNewAnalysis}>
                Попробовать другой сайт
            </button>
        </div>
    );
}

