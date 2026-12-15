import { Dice3D } from './Dice3D';

export function SidePanel({ G, ctx, moves, isAnimating }) {
  const currentPlayer = G.players[ctx.currentPlayer];
  const playerList = Object.values(G.players);

  const formatPos = (pos) => {
    if (pos === 0) return 'På START';
    if (pos === 109) return 'I mål (4. KVARTAL)';
    return `Dag ${pos}`;
  };

  return (
    <div className="right-column">
      <aside className="side-panel">
        <h2 className="panel-title">Landmandsspillet</h2>

        {G.allFinished ? (
          <div className="turn-card" style={{ borderLeftColor: '#44bd32' }}>
            <span className="turn-label">ÅRET ER SLUT!</span>
            <strong className="turn-player">Alle er i mål på 4. KVARTAL</strong>
            <button
              className="roll-button"
              style={{ marginTop: '8px' }}
              onClick={() => moves.startNextYear()}
            >
              🌱 Start næste år (Ryk til START)
            </button>
          </div>
        ) : (
          <div className="turn-card" style={{ borderLeftColor: currentPlayer.color }}>
            <span className="turn-label">
              {G.extraRoll ? '🔥 EKSTRA SLAG (SLOG 6):' : 'DET ER TUR TIL:'}
            </span>
            <strong className="turn-player">{currentPlayer.name}</strong>
          </div>
        )}

        <div className="players-section">
          <h3>Spillere</h3>
          {playerList.map((p) => {
            const availableMarkers = p.markersLeft ?? 4;
            const insuranceVal = p.insurance ?? 0;

            return (
              <div
                key={p.id}
                className={`player-row ${!G.allFinished && p.id === ctx.currentPlayer ? 'active-row' : ''}`}
              >
                <span className="dot" style={{ backgroundColor: p.color }} />
                <div className="player-info">
                  <strong>
                    {p.name} {G.firstFinisherId === p.id ? '🏆' : ''}
                  </strong>
                  <span>
                    {formatPos(p.position)} • År {p.year}
                  </span>

                  {/* De 4 markeringsbrikker i spillerens egen farve */}
                  <div
                    className="player-markers"
                    title={`${availableMarkers} af 4 markeringsbrikker tilbage`}
                  >
                    {Array.from({ length: 4 }).map((_, idx) => {
                      const isAvailable = idx < availableMarkers;
                      return (
                        <span
                          key={idx}
                          className={`marker-chip ${isAvailable ? 'available' : 'used'}`}
                          style={{
                            backgroundColor: isAvailable ? p.color : 'transparent',
                            borderColor: p.color,
                          }}
                        />
                      );
                    })}
                  </div>

                  {/* Forsikringsstatus med skjold */}
                  <div className={`player-insurance ${insuranceVal === 0 ? 'no-insurance' : ''}`}>
                    🛡️ Forsikring:{' '}
                    <span>
                      {insuranceVal > 0
                        ? `${insuranceVal.toLocaleString()} kr.`
                        : 'Ingen forsikring'}
                    </span>
                  </div>
                </div>
                <span className="player-money">{p.money.toLocaleString()} kr.</span>
              </div>
            );
          })}
        </div>
      </aside>

      <div className="log-card">
        <h3>Seneste træk</h3>
        <ul>
          {G.log.map((entry, idx) => (
            <li key={idx} className={idx === 0 ? 'latest-log' : ''}>
              {entry}
            </li>
          ))}
        </ul>
      </div>

      {!G.allFinished && (
        <div className="dice-tray">
          <Dice3D
            variant="white"
            value={G.lastDice}
            onRoll={() => moves.rollAndMove()}
            disabled={isAnimating}
          />
          <Dice3D
            variant="green"
            value={G.lastCropDice}
            onRoll={() => moves.rollCropDice()}
            disabled={isAnimating}
          />
        </div>
      )}
    </div>
  );
}
