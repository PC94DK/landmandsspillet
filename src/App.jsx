import { useState, useEffect, useMemo } from 'react';
import { Client } from 'boardgame.io/react';
import { SocketIO } from 'boardgame.io/multiplayer';
import { Landmandsspillet } from './gameLogic';
import { generateCalendarTrack, MONTH_BANDS } from './boardData';
import { CardDecks } from './components/CardDecks';
import { InlandMap } from './components/InlandMap';
import { PlayerToken } from './components/PlayerToken';
import { SidePanel } from './components/SidePanel';
import { StartLobby } from './components/StartLobby';
import { VictoryModal } from './components/VictoryModal';
import { DrawnCardModal } from './components/DrawnCardModal';


import './App.css';


const CALENDAR_DAYS = generateCalendarTrack();
const TOP_DAYS = CALENDAR_DAYS.filter((d) => d.quarter === 'q3').reverse();
const OTHER_DAYS = CALENDAR_DAYS.filter((d) => d.quarter !== 'q3');
const OTHER_MONTHS = MONTH_BANDS.filter((m) => m.quarter !== 'q3');

function GameBoard({ G, ctx, moves, playerID, onBackToLobby, myCustomName }) {
  useEffect(() => {
    if (playerID && myCustomName && G.players[playerID]?.shortName !== myCustomName) {
      moves.setPlayerName(playerID, myCustomName);
    }
  }, [playerID, myCustomName, G.players, moves]);

  const [visualPos, setVisualPos] = useState(() => {
    const initial = {};
    Object.values(G.players).forEach((p) => {
      initial[p.id] = p.position;
    });
    return initial;
  });

  const isAnimating = Object.values(G.players).some(
    (p) => (visualPos[p.id] ?? p.position) !== p.position
  );

  const isMyTurn =
    playerID === null || playerID === undefined || playerID === ctx.currentPlayer;

  useEffect(() => {
    if (!isAnimating) return;

    const timer = setTimeout(() => {
      setVisualPos((prev) => {
        const next = { ...prev };
        Object.values(G.players).forEach((p) => {
          const current = prev[p.id] ?? 0;
          if (current < p.position) {
            next[p.id] = current + 1;
          } else if (current > p.position) {
            next[p.id] = p.position;
          }
        });
        return next;
      });
    }, 350);

    return () => clearTimeout(timer);
  }, [G.players, visualPos, isAnimating]);

  const players = Object.values(G.players).map((p) => ({
    ...p,
    displayPos: visualPos[p.id] ?? p.position,
  }));

  const startPlayers = players.filter((p) => p.displayPos === 0);
  const finishedPlayers = players.filter((p) => p.displayPos === 109);

  return (
    <div className="board-wrapper">
      <CardDecks G={G} ctx={ctx} moves={moves} isMyTurn={isMyTurn} />

      <div className="alga-board">
        <div className="corner corner-bottom-left q4-bg">
          <span>4. KVARTAL</span>
          <div className="tokens-holder">
            {finishedPlayers.map((p) => (
              <PlayerToken
                key={p.id}
                player={p}
                isHopping={isAnimating && p.displayPos !== p.position}
              />
            ))}
          </div>
        </div>

        <div className="start-space">
          <span>START</span>
          <div className="tokens-holder">
            {startPlayers.map((p) => (
              <PlayerToken key={p.id} player={p} />
            ))}
          </div>
        </div>

        <div className="corner corner-bottom-right q1-bg"><span>1. KVARTAL</span></div>
        <div className="corner corner-top-right q2-bg"><span>2. KVARTAL</span></div>
        <div className="corner corner-top-left q3-bg"><span>3. KVARTAL</span></div>

        <div className="top-quarter-bar q3-bg">
          <div className="top-months">
            <span>SEPTEMBER</span>
            <span>AUGUST</span>
            <span>JULI</span>
          </div>
          <div className="top-days">
            {TOP_DAYS.map((item) => {
              const here = players.filter((p) => p.displayPos === item.day);
              return (
                <div
                  key={item.day}
                  className={`top-day-cell ${item.day === 72 || item.day === 63 ? 'month-divider-right' : ''}`}
                >
                  <span
                    className={`day-number ${item.isRed ? 'red-day' : ''} ${item.isSow ? 'sow-day' : ''}`}
                  >
                    {item.day}
                  </span>
                  <div className="tokens-holder">
                    {here.map((p) => (
                      <PlayerToken
                        key={p.id}
                        player={p}
                        isHopping={isAnimating && p.displayPos !== p.position}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {OTHER_MONTHS.map((m) => (
          <div
            key={m.name}
            className={`month-band ${m.quarter}-bg side-${m.side}`}
            style={{ gridRow: m.row, gridColumn: m.col }}
          >
            <span>{m.name}</span>
          </div>
        ))}

        {OTHER_DAYS.map((item) => {
          const here = players.filter((p) => p.displayPos === item.day);
          return (
            <div
              key={item.day}
              className={`day-cell ${item.quarter}-bg ${item.isMonthStart ? 'month-divider' : ''}`}
              style={{ gridRow: item.row, gridColumn: item.col }}
            >
              <span
                className={`day-number ${item.isRed ? 'red-day' : ''} ${item.isSow ? 'sow-day' : ''}`}
              >
                {item.day}
              </span>
              <div className="tokens-holder">
                {here.map((p) => (
                  <PlayerToken
                    key={p.id}
                    player={p}
                    isHopping={isAnimating && p.displayPos !== p.position}
                  />
                ))}
              </div>
            </div>
          );
        })}

        <InlandMap G={G} ctx={ctx} moves={moves} isMyTurn={isMyTurn} />
      </div>
            <VictoryModal G={G} onBackToLobby={onBackToLobby} />
      <DrawnCardModal G={G} ctx={ctx} moves={moves} isMyTurn={isMyTurn} />


      <SidePanel
        G={G}
        ctx={ctx}
        moves={moves}
        isAnimating={isAnimating}
        playerID={playerID}
        onBackToLobby={onBackToLobby}
      />
    </div>
  );
}

function App() {
  const [gameConfig, setGameConfig] = useState(null);

  const GameClient = useMemo(() => {
    if (!gameConfig) return null;

    const configuredGame = {
      ...Landmandsspillet,
      setup: (context) =>
        Landmandsspillet.setup(context, { playerNames: gameConfig.playerNames }),
    };

    if (gameConfig.mode === 'online') {
      const serverUrl =
        import.meta.env.VITE_SERVER_URL || `http://${window.location.hostname}:8000`;
      return Client({
        game: configuredGame,
        board: (props) => (
          <GameBoard
            {...props}
            onBackToLobby={() => setGameConfig(null)}
            myCustomName={gameConfig.myCustomName}
          />
        ),
        numPlayers: gameConfig.numPlayers,
        multiplayer: SocketIO({ server: serverUrl }),
        debug: false,
      });
    }

    return Client({
      game: configuredGame,
      board: (props) => (
        <GameBoard {...props} onBackToLobby={() => setGameConfig(null)} />
      ),
      numPlayers: gameConfig.numPlayers,
      debug: false,
    });
  }, [gameConfig]);

  if (!gameConfig || !GameClient) {
    return <StartLobby onStartGame={setGameConfig} />;
  }

  if (gameConfig.mode === 'online') {
    return (
      <GameClient
        matchID={gameConfig.matchID}
        playerID={gameConfig.playerID}
      />
    );
  }

  return <GameClient />;
}

export default App;
