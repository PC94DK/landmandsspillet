import { calculatePlayerNetWorth } from '../gameLogic';

export function VictoryModal({ G, onBackToLobby }) {
  if (G.phase !== 'gameOver' || !G.winnerId) return null;

  const winner = G.players[G.winnerId];

  // Beregn samlet værdi for alle spillere og sortér (vinderen af Slottet er altid nr. 1)
  const standings = Object.values(G.players)
    .map((p) => ({
      player: p,
      isSlotWinner: p.id === G.winnerId,
      worth: calculatePlayerNetWorth(G, p.id),
    }))
    .sort((a, b) => {
      if (a.isSlotWinner) return -1;
      if (b.isSlotWinner) return 1;
      return b.worth.total - a.worth.total;
    });

  return (
    <div className="victory-overlay">
      <div className="victory-card">
        <div className="victory-header">
          <span className="victory-trophy">🏰🏆</span>
          <h1>Tillykke {winner.shortName}!</h1>
          <p>{winner.name} har købt Slottet og vundet Landmandsspillet!</p>
        </div>

        <div className="standings-table">
          <div className="standings-header">
            <span>Plads</span>
            <span>Spiller</span>
            <span>Kontant</span>
            <span>Gård + Skov + Dyr</span>
            <span>Samlet værdi</span>
          </div>

          {standings.map((row, idx) => {
            const assetsTotal = row.worth.farm + row.worth.forests + row.worth.livestock;
            return (
              <div
                key={row.player.id}
                className={`standings-row ${idx === 0 ? 'first-place' : ''}`}
              >
                <span className="rank-badge">#{idx + 1}</span>
                <span className="rank-player">
                  <span className="dot" style={{ backgroundColor: row.player.color }} />
                  {row.player.shortName} {idx === 0 ? '👑' : ''}
                </span>
                <span>{row.worth.cash.toLocaleString()} kr.</span>
                <span>{assetsTotal.toLocaleString()} kr.</span>
                <strong className="rank-total">{row.worth.total.toLocaleString()} kr.</strong>
              </div>
            );
          })}
        </div>

        <button type="button" className="start-game-btn" onClick={onBackToLobby}>
          🔄 Tilbage til startskærm (Nyt spil)
        </button>
      </div>
    </div>
  );
}
