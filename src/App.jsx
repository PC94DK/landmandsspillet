import { useState, useEffect } from 'react';
import { Client } from 'boardgame.io/react';
import { Landmandsspillet } from './gameLogic';
import { generateCalendarTrack, MONTH_BANDS } from './boardData';
import { CardDecks } from './components/CardDecks';
import { InlandMap } from './components/InlandMap';
import { PlayerToken } from './components/PlayerToken';
import { SidePanel } from './components/SidePanel';
import './App.css';

const CALENDAR_DAYS = generateCalendarTrack();
const TOP_DAYS = CALENDAR_DAYS.filter((d) => d.quarter === 'q3').reverse();
const OTHER_DAYS = CALENDAR_DAYS.filter((d) => d.quarter !== 'q3');
const OTHER_MONTHS = MONTH_BANDS.filter((m) => m.quarter !== 'q3');

function GameBoard({ G, ctx, moves }) {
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
      <CardDecks />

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

        <InlandMap />
      </div>

      <SidePanel G={G} ctx={ctx} moves={moves} isAnimating={isAnimating} />
    </div>
  );
}

const App = Client({
  game: Landmandsspillet,
  board: GameBoard,
  numPlayers: 2,
  debug: false,
});

export default App;
