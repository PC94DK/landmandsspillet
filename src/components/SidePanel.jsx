import { Dice3D } from './Dice3D';

export function SidePanel({ G, ctx, moves, isAnimating, playerID, onBackToLobby }) {
  const currentPlayer = G.players[ctx.currentPlayer];
  const playerList = Object.values(G.players);

  const isMyTurn =
    playerID === null || playerID === undefined || playerID === ctx.currentPlayer;

  const formatPos = (pos) => {
    if (pos === 0) return 'På START';
    if (pos === 109) return 'I mål (4. KVARTAL)';
    return `Dag ${pos}`;
  };

  return (
    <div className="right-column">
      <aside className="side-panel">
        <div className="panel-header-row">
          <h2 className="panel-title">Landmandsspillet</h2>
          <button
            type="button"
            className="lobby-back-btn"
            onClick={onBackToLobby}
            title="Tilbage til startskærmen"
          >
            Lobby
          </button>
        </div>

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
        ) : G.phase === 'setup' ? (
          <div className="turn-card" style={{ borderLeftColor: currentPlayer.color }}>
            <span className="turn-label">
              {G.setupStep === 'homestead'
                ? '🏡 OPSTART (TRIN 1 AF 2):'
                : `🌾 OPSTART (TRIN 2 AF 2 – ${currentPlayer.startingCrops.length}/3):`}
            </span>
            <strong className="turn-player">{currentPlayer.name}</strong>
            <span className="setup-instruction">
              {G.setupStep === 'homestead'
                ? 'Klik på et ledigt husmandssted på kortet'
                : 'Klik på 3 forskellige afgrøder til venstre'}
            </span>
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
            disabled={isAnimating || !isMyTurn || G.phase === 'setup'}
          />
          <Dice3D
            variant="green"
            value={G.lastCropDice}
            onRoll={() => moves.rollCropDice()}
            disabled={isAnimating || !isMyTurn || G.phase === 'setup'}
          />
        </div>
      )}
    </div>
  );
}
