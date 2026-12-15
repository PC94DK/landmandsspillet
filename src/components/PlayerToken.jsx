export function PlayerToken({ player, isHopping }) {
  return (
    <div
      key={player.displayPos}
      className={`player-token ${isHopping ? 'token-hop' : ''}`}
      style={{ backgroundColor: player.color }}
      title={`${player.name} (Dag ${player.displayPos})`}
    >
      {Number(player.id) + 1}
    </div>
  );
}
