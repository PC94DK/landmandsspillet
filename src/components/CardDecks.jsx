const QUARTER_DECKS = [
  { id: 'q1', label: '1. KVARTAL', colorClass: 'deck-q1' },
  { id: 'q2', label: '2. KVARTAL', colorClass: 'deck-q2' },
  { id: 'q3', label: '3. KVARTAL', colorClass: 'deck-q3' },
  { id: 'q4', label: '4. KVARTAL', colorClass: 'deck-q4' },
];

export const CROP_TYPES = [
  { id: 'hvede', label: 'Hvede', icon: '🌾', colorClass: 'crop-hvede' },
  { id: 'byg', label: 'Byg', icon: '🌿', colorClass: 'crop-byg' },
  { id: 'rug', label: 'Rug', icon: '🥖', colorClass: 'crop-rug' },
  { id: 'havre', label: 'Havre', icon: '🥣', colorClass: 'crop-havre' },
  { id: 'roer', label: 'Roer', icon: '🫒', colorClass: 'crop-roer' },
  { id: 'kartofler', label: 'Kartofler', icon: '🥔', colorClass: 'crop-kartofler' },
];

export function CardDecks() {
  return (
    <aside className="left-column">
      {/* BOKS 1: De 4 kvartalsbunker */}
      <div className="decks-group">
        <span className="decks-heading">Kvartalskort</span>
        <div className="quarter-decks-grid">
          {QUARTER_DECKS.map((deck) => (
            <div key={deck.id} className={`card-stack ${deck.colorClass}`}>
              <div className="card-top">
                <div className="card-pattern">
                  <span className="card-title">{deck.label}</span>
                  <span className="card-sub">LANDMANDSSPILLET</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOKS 2 (I MIDTEN): De 6 afgrødebunker (runde brikker) */}
      <div className="decks-group crops-group">
        <span className="decks-heading">Afgrøder</span>
        <div className="crops-grid">
          {CROP_TYPES.map((crop) => (
            <div
              key={crop.id}
              className={`crop-token-stack ${crop.colorClass}`}
              title={`Bunke: ${crop.label}`}
            >
              <span className="crop-icon">{crop.icon}</span>
              <span className="crop-name">{crop.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* BOKS 3: Specialkort & øvrige bunker */}
      <div className="decks-group">
        <span className="decks-heading">Øvrige kort</span>
        <div className="special-decks-list">
          <div className="single-card card-formand">
            <div className="card-pattern">
              <span className="card-badge">👑</span>
              <span className="card-title">FORMANDSKORT</span>
              <span className="card-sub">Særlig funktion</span>
            </div>
          </div>

          <div className="card-stack card-forsikring">
            <div className="card-top">
              <div className="card-pattern">
                <span className="card-badge">🛡️</span>
                <span className="card-title">FORSIKRINGSKORT</span>
                <span className="card-sub">Bunke</span>
              </div>
            </div>
          </div>

          <div className="card-stack card-dyr">
            <div className="card-top">
              <div className="card-pattern">
                <span className="card-badge">🐄</span>
                <span className="card-title">DYREBESÆTNING</span>
                <span className="card-sub">Bunke</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
