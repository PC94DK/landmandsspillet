import { useState } from 'react';
import quarterCards from '../data/quarterCards.json';

export function CardPreviewModal({ onClose }) {
  const [selectedQuarter, setSelectedQuarter] = useState('q1');
  const cards = quarterCards[selectedQuarter] || [];

  return (
    <div className="victory-overlay" style={{ zIndex: 250 }}>
      <div className="card-preview-modal">
        <div className="card-preview-header">
          <div>
            <h2>🃏 Visuelt Kort-tjek ({cards.length} kort)</h2>
            <p>Tjek tekst, overskrifter og linjeskift på alle kort før logik kobles på</p>
          </div>
          <button type="button" className="popover-close-x" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="preview-quarter-tabs">
          {['q1', 'q2', 'q3', 'q4'].map((q, idx) => (
            <button
              key={q}
              type="button"
              className={`lobby-tab ${selectedQuarter === q ? 'active' : ''}`}
              onClick={() => setSelectedQuarter(q)}
            >
              {idx + 1}. KVARTAL ({(quarterCards[q] || []).length})
            </button>
          ))}
        </div>

        <div className="preview-cards-grid">
          {cards.length === 0 ? (
            <p className="renewal-empty">Ingen kort oprettet i dette kvartal endnu.</p>
          ) : (
            cards.map((card) => (
              <div key={card.id} className={`physical-event-card card-${selectedQuarter}`}>
                <div className="event-card-band">
                  <span>{selectedQuarter.toUpperCase()} • {card.id}</span>
                  <span>LANDMANDSSPILLET</span>
                </div>

                <div className="event-card-body">
                  <h4 className="event-card-title">{card.title}</h4>
                  {card.text && <p className="event-card-text">{card.text}</p>}

                  {card.subTitle && (
                    <h5 className="event-card-subtitle">{card.subTitle}</h5>
                  )}
                  {card.subText && (
                    <p className="event-card-text">{card.subText}</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
