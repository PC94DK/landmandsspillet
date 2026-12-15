import { useState } from 'react';
import { PLAYER_CONFIG } from '../gameLogic';

export function StartLobby({ onStartGame }) {
  const [mode, setMode] = useState('local'); // 'local' eller 'online'
  const [playerNames, setPlayerNames] = useState(['Spiller 1', 'Spiller 2']);
  const [onlineName, setOnlineName] = useState('');
  const [matchID, setMatchID] = useState('gaard1');
  const [seatID, setSeatID] = useState('0');
  const [onlinePlayersCount, setOnlinePlayersCount] = useState(2);

  const handleAddPlayer = () => {
    if (playerNames.length < 4) {
      const nextIndex = playerNames.length;
      setPlayerNames([...playerNames, PLAYER_CONFIG[nextIndex].defaultName]);
    }
  };

  const handleRemovePlayer = (index) => {
    if (playerNames.length > 2) {
      setPlayerNames(playerNames.filter((_, i) => i !== index));
    }
  };

  const handleNameChange = (index, value) => {
    const updated = [...playerNames];
    updated[index] = value;
    setPlayerNames(updated);
  };

  const handleStartLocal = (e) => {
    e.preventDefault();
    onStartGame({
      mode: 'local',
      numPlayers: playerNames.length,
      playerNames,
    });
  };

  const handleStartOnline = (e) => {
    e.preventDefault();
    const names = Array.from({ length: onlinePlayersCount }, (_, i) =>
      String(i) === seatID && onlineName.trim()
        ? onlineName.trim()
        : PLAYER_CONFIG[i].defaultName
    );

    onStartGame({
      mode: 'online',
      numPlayers: onlinePlayersCount,
      matchID: matchID.trim() || 'gaard1',
      playerID: seatID,
      playerNames: names,
      myCustomName: onlineName.trim(),
    });
  };

  return (
    <div className="lobby-overlay">
      <div className="lobby-card">
        <div className="lobby-header">
          <span className="lobby-icon">🚜🌾</span>
          <h1>Landmandsspillet</h1>
          <p>Vælg spiltypen og gør klar til såtid!</p>
        </div>

        {/* Faner: Lokalt spil vs. Online multiplayer */}
        <div className="lobby-tabs">
          <button
            type="button"
            className={`lobby-tab ${mode === 'local' ? 'active' : ''}`}
            onClick={() => setMode('local')}
          >
            🖥️ Lokalt spil (Samme skærm)
          </button>
          <button
            type="button"
            className={`lobby-tab ${mode === 'online' ? 'active' : ''}`}
            onClick={() => setMode('online')}
          >
            🌐 Online spil (Hver sin skærm)
          </button>
        </div>

        {mode === 'local' ? (
          <form onSubmit={handleStartLocal} className="lobby-form">
            <div className="lobby-players-list">
              {playerNames.map((name, idx) => {
                const cfg = PLAYER_CONFIG[idx];
                return (
                  <div key={idx} className="lobby-player-row">
                    <span
                      className="lobby-color-badge"
                      style={{ backgroundColor: cfg.color }}
                      title={cfg.colorName}
                    >
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => handleNameChange(idx, e.target.value)}
                      placeholder={cfg.defaultName}
                      maxLength={18}
                      required
                    />
                    <span className="lobby-color-label">{cfg.colorName}</span>
                    {playerNames.length > 2 && (
                      <button
                        type="button"
                        className="remove-player-btn"
                        onClick={() => handleRemovePlayer(idx)}
                        title="Fjern spiller"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {playerNames.length < 4 && (
              <button
                type="button"
                className="add-player-btn"
                onClick={handleAddPlayer}
              >
                + Tilføj spiller ({playerNames.length}/4)
              </button>
            )}

            <button type="submit" className="start-game-btn">
              Start spil ({playerNames.length} spillere)
            </button>
          </form>
        ) : (
          <form onSubmit={handleStartOnline} className="lobby-form">
            <div className="online-field">
              <label>Dit navn:</label>
              <input
                type="text"
                value={onlineName}
                onChange={(e) => setOnlineName(e.target.value)}
                placeholder="F.eks. Anders"
                maxLength={18}
                required
              />
            </div>

            <div className="online-row">
              <div className="online-field">
                <label>Spil-kode (Rum):</label>
                <input
                  type="text"
                  value={matchID}
                  onChange={(e) => setMatchID(e.target.value)}
                  placeholder="gaard1"
                  required
                />
              </div>

              <div className="online-field">
                <label>Antal spillere:</label>
                <select
                  value={onlinePlayersCount}
                  onChange={(e) => {
                    const count = Number(e.target.value);
                    setOnlinePlayersCount(count);
                    if (Number(seatID) >= count) setSeatID('0');
                  }}
                >
                  <option value={2}>2 spillere</option>
                  <option value={3}>3 spillere</option>
                  <option value={4}>4 spillere</option>
                </select>
              </div>
            </div>

            <div className="online-field">
              <label>Vælg din plads & farve:</label>
              <div className="seat-selector">
                {PLAYER_CONFIG.slice(0, onlinePlayersCount).map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    className={`seat-btn ${seatID === cfg.id ? 'selected' : ''}`}
                    style={{ borderColor: cfg.color }}
                    onClick={() => setSeatID(cfg.id)}
                  >
                    <span className="dot" style={{ backgroundColor: cfg.color }} />
                    {cfg.defaultName} ({cfg.colorName})
                  </button>
                ))}
              </div>
            </div>

            <p className="online-hint">
              💡 Alle spillere skal indtaste samme <strong>Spil-kode</strong> og vælge hver sin plads (Spiller 1, 2, 3 eller 4).
            </p>

            <button type="submit" className="start-game-btn">
              Deltag i online spil
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
