import { Dice3D } from './Dice3D';
import { getQuarterForDay, countPlayerCrops, calculatePlayerHarvestDetails } from '../gameLogic';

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

  const canRollWhite =
    !isAnimating && isMyTurn && G.phase === 'playing' && G.turnStep === 'roll';
  const canRollGreen =
    !isAnimating && isMyTurn && G.phase === 'playing' && G.turnStep === 'sow';

  const currentCropsCount = countPlayerCrops(G, currentPlayer.id);
  const harvestDetails = calculatePlayerHarvestDetails(G, currentPlayer.id);
  const canHarvestNow =
    !isAnimating &&
    isMyTurn &&
    G.phase === 'playing' &&
    G.turnStep === 'roll' &&
    !currentPlayer.hasHarvestedThisYear &&
    getQuarterForDay(currentPlayer.position) === 'q3' &&
    currentCropsCount > 0;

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
        ) : G.turnStep === 'sow' ? (
          <div className="turn-card" style={{ borderLeftColor: '#2ecc71' }}>
            <span className="turn-label">🌱 GRØNT SÅ-FELT (DAG {currentPlayer.position}):</span>
            <strong className="turn-player">{currentPlayer.name}</strong>
            <span className="setup-instruction" style={{ color: '#2ecc71' }}>
              Slå med grøn terning eller spring over
            </span>
            <button
              type="button"
              className="skip-sow-btn"
              disabled={!isMyTurn}
              onClick={() => moves.finishSowAction()}
            >
              ⏭️ Spring såning over
            </button>
          </div>
        ) : G.turnStep === 'sowAction' ? (
          <div className="turn-card" style={{ borderLeftColor: '#2ecc71' }}>
            <span className="turn-label">🌱 SÅNING ({G.sowPointsAvailable} AFGRØDE(R) TILBAGE):</span>
            <strong className="turn-player">{currentPlayer.name}</strong>
            <span className="setup-instruction" style={{ color: '#2ecc71' }}>
              Klik på en gyldig afgrøde til venstre
            </span>
            {G.sowPointsAvailable === G.lastCropDice && (
              <button
                type="button"
                className="skip-sow-btn"
                disabled={!isMyTurn}
                onClick={() => moves.finishSowAction()}
              >
                ⏭️ Spring såning over
              </button>
            )}
          </div>
        ) : G.turnStep === 'card' ? (
          <div className="turn-card" style={{ borderLeftColor: '#e84118' }}>
            <span className="turn-label">🟥 RØDT FELT (DAG {currentPlayer.position}):</span>
            <strong className="turn-player">{currentPlayer.name}</strong>
            <span className="setup-instruction" style={{ color: '#ff7979' }}>
              Klik på den lysende kvartalsbunke til venstre!
            </span>
          </div>
        ) : (
          <div className="turn-card" style={{ borderLeftColor: currentPlayer.color }}>
            <span className="turn-label">
              {G.extraRoll ? '🔥 EKSTRA SLAG (SLOG 6):' : 'DET ER TUR TIL:'}
            </span>
            <strong className="turn-player">{currentPlayer.name}</strong>

            {canHarvestNow && (
              <button
                type="button"
                className="harvest-btn"
                onClick={() => moves.harvestCrops()}
              >
                🌾 Jeg vil høste ({currentCropsCount}x = {harvestDetails.total.toLocaleString()} kr.)
              </button>
            )}
          </div>
        )}
        <div className="players-section">
          <h3>Spillere</h3>
          {playerList.map((p) => {
            const availableMarkers = p.markersLeft ?? 4;
            const insuranceVal = p.insurance ?? 0;
            const livestockVal = p.livestockCount ?? 0;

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
                    {formatPos(p.position)} • År {p.year} {p.hasHarvestedThisYear ? '• Høstet ✓' : ''}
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

                  <div className={`player-livestock ${livestockVal === 0 ? 'no-livestock' : ''}`}>
                    🐄 Besætning:{' '}
                    <span>
                      {livestockVal > 0 ? `${livestockVal} / 2 kort` : 'Ingen besætning'}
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
      <div className="harvest-rates-info">
        <div className="rate-item" title="Husmandssted">
          <svg className="rate-building-svg" viewBox="0 0 80 54">
            <polygon points="12,26 40,8 68,26" fill="#c0392b" stroke="#78281f" strokeWidth="2" />
            <rect x="52" y="10" width="6" height="12" fill="#922b21" />
            <rect x="16" y="26" width="48" height="22" fill="#e74c3c" stroke="#78281f" strokeWidth="1.5" />
            <rect x="35" y="34" width="10" height="14" fill="#f5cba7" />
          </svg>
          <span>100.000 pr. afgrøde</span>
        </div>

        <span className="rate-separator">●</span>

        <div className="rate-item" title="Bondegård">
          <svg className="rate-building-svg" viewBox="0 0 96 60">
            <polygon points="10,24 48,6 86,24" fill="#a93226" stroke="#641e16" strokeWidth="2" />
            <rect x="14" y="24" width="68" height="18" fill="#fdfefe" stroke="#7f8c8d" strokeWidth="1.5" />
            <rect x="44" y="28" width="8" height="14" fill="#784212" />
            <rect x="10" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
            <rect x="64" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
          </svg>
          <span>300.000 pr. afgrøde</span>
        </div>

        <span className="rate-separator">●</span>

        <div className="rate-item" title="Herregård">
          <svg className="rate-building-svg" viewBox="0 0 110 64">
            <polygon points="14,26 55,6 96,26" fill="#34495e" stroke="#1c2833" strokeWidth="2" />
            <polygon points="42,26 55,14 68,26" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
            <rect x="18" y="26" width="74" height="24" fill="#f7dc6f" stroke="#b7950b" strokeWidth="1.5" />
            <rect x="8" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
            <rect x="86" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
            <rect x="50" y="36" width="10" height="14" fill="#7e5109" />
          </svg>
          <span>1.000.000 pr. afgrøde</span>
        </div>
      </div>

      {!G.allFinished && (
        <div className="dice-tray">
          <Dice3D
            variant="white"
            value={G.lastDice}
            onRoll={() => moves.rollAndMove()}
            disabled={!canRollWhite}
          />
          <Dice3D
            variant="green"
            value={G.lastCropDice}
            onRoll={() => moves.rollCropDice()}
            disabled={!canRollGreen}
          />
        </div>
      )}
    </div>
  );
}
