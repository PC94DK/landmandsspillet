import { CROP_TYPES } from './CardDecks';
import { previewCardOutcome } from '../logic/cardEngine';
import { PROPERTIES } from '../boardData';
import { getCropCostForProperty } from '../logic/farmHelpers';

export function DrawnCardModal({ G, ctx, moves, isMyTurn }) {
  const card = G.drawnCard;
  if (!card) return null;

  const currentPlayer = G.players[ctx.currentPlayer];
  const quarter = G.drawnCardQuarter || 'q1';
  const eff = card.effect || {};
  const outcome = previewCardOutcome(G, ctx, card);

  const homeProp = PROPERTIES.find((p) => p.id === currentPlayer?.homesteadId);
  const cropCost = getCropCostForProperty(homeProp?.category || 'husmandssted');

  return (
    <div className="victory-overlay" style={{ zIndex: 220 }}>
      <div className="drawn-card-dialog">
        <div className={`physical-event-card card-${quarter}`} style={{ minHeight: '250px' }}>
          <div className="event-card-band">
            <span>{quarter.toUpperCase()} • {currentPlayer.shortName}</span>
            <span>LANDMANDSSPILLET</span>
          </div>

          <div className="event-card-body">
            <h4 className="event-card-title" style={{ fontSize: '17px' }}>{card.title}</h4>
            {card.text && <p className="event-card-text">{card.text}</p>}

            {card.subTitle && (
              <h5 className="event-card-subtitle">{card.subTitle}</h5>
            )}
            {card.subText && (
              <p className="event-card-text">{card.subText}</p>
            )}
          </div>
        </div>

        {outcome.summary && (
          <div className="drawn-card-summary">{outcome.summary}</div>
        )}

        {eff.type === 'diceGain' ? (
          <div className="drawn-card-actions">
            {G.drawnCardDice === null || G.drawnCardDice === undefined ? (
              <button
                type="button"
                className="start-game-btn"
                disabled={!isMyTurn}
                onClick={() => moves.rollDrawnCardDice()}
              >
                🎲 Slå med terningen ({eff.perPip.toLocaleString()} kr. pr. øje)
              </button>
            ) : (
              <>
                <div className="drawn-card-summary">
                  Du slog <strong>{G.drawnCardDice}</strong> → Du modtager{' '}
                  <strong>{(G.drawnCardDice * eff.perPip).toLocaleString()} kr.</strong>!
                </div>
                <button
                  type="button"
                  className="start-game-btn"
                  disabled={!isMyTurn}
                  onClick={() => moves.resolveDrawnCard()}
                >
                  ✅ Modtag gevinst & afslut kort
                </button>
              </>
            )}
          </div>
        ) : G.cardSubMode === 'freeSingleCrop' ? (
          <div className="drawn-card-actions">
            <span className="setup-instruction" style={{ textAlign: 'center' }}>
              Vælg 1 gratis afgrødebrik:
            </span>
            <div className="modal-crops-row">
              {CROP_TYPES.map((crop) => (
                <button
                  key={crop.id}
                  type="button"
                  disabled={!isMyTurn}
                  onClick={() => moves.pickCardCrop(crop.id)}
                  className={`crop-token-stack ${crop.colorClass}`}
                  style={{ width: '54px', height: '54px' }}
                >
                  <span className="crop-icon">{crop.icon}</span>
                  <span className="crop-name">{crop.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : G.cardSubMode === 'floodResow' ? (
          <div className="drawn-card-actions">
            <span className="setup-instruction" style={{ textAlign: 'center' }}>
              Køb op til 3 nye afgrøder ({(G.cardCropsBought || []).length}/3 • {cropCost.toLocaleString()} kr./stk):
            </span>
            <div className="modal-crops-row">
              {CROP_TYPES.map((crop) => {
                const alreadyBought = (G.cardCropsBought || []).includes(crop.id);
                const canAfford = (currentPlayer?.money ?? 0) >= cropCost;
                const disabled =
                  !isMyTurn ||
                  alreadyBought ||
                  !canAfford ||
                  (G.cardCropsBought || []).length >= 3;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => moves.pickCardCrop(crop.id)}
                    className={`crop-token-stack ${crop.colorClass} ${disabled ? 'used-crop' : ''}`}
                    style={{ width: '54px', height: '54px' }}
                  >
                    <span className="crop-icon">{crop.icon}</span>
                    <span className="crop-name">{crop.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="start-game-btn"
              disabled={!isMyTurn}
              onClick={() => moves.finishCardSubMode()}
            >
              ✅ Færdig med såning
            </button>
          </div>
        ) : (
          <div className="drawn-card-actions">
            <button
              type="button"
              className="start-game-btn"
              disabled={!isMyTurn}
              onClick={() => moves.resolveDrawnCard()}
            >
              ✅ Udfør & fortsæt
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
