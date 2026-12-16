import { useState } from 'react';
import {
  INSURANCE_TIERS,
  findTargetFieldForSow,
  getPlayerLivestockPrice,
} from '../gameLogic';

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

export function CardDecks({ G, ctx, moves, isMyTurn }) {
  const [showLivestockModal, setShowLivestockModal] = useState(false);
  const [showInsuranceModal, setShowInsuranceModal] = useState(false);
  const [selectedInsuranceTier, setSelectedInsuranceTier] = useState(null);

  const currentPlayer = G?.players?.[ctx?.currentPlayer];
  const isChoosingStartCrops =
    isMyTurn && G?.phase === 'setup' && G?.setupStep === 'crops';
  const isBuyingSowCrops =
    isMyTurn && G?.phase === 'playing' && G?.turnStep === 'sowAction' && G?.sowPointsAvailable > 0;
  const mustDrawCard =
    isMyTurn && G?.phase === 'playing' && G?.turnStep === 'card';

  const isYearEndMarket =
    isMyTurn && G?.phase === 'yearEnd' && G?.yearEndStep === 'market';
  const isYearEndInsurance =
    isMyTurn && G?.phase === 'yearEnd' && G?.yearEndStep === 'insurance';

  const yearEndBought = currentPlayer?.yearEndCropsBought || [];
  const isBuyingYearEndCrops =
    isYearEndMarket && yearEndBought.length < 3;

  const highlightCrops = isChoosingStartCrops || isBuyingSowCrops || isBuyingYearEndCrops;

  const isBeforeRollPhase =
    isMyTurn &&
    ((G?.phase === 'playing' && G?.turnStep === 'roll' && !currentPlayer?.finishedYear) ||
      isYearEndMarket ||
      isYearEndInsurance) &&
    !G?.allFinished;

  const livestockCount = currentPlayer?.livestockCount || 0;
  const livestockPrice = currentPlayer ? getPlayerLivestockPrice(G, currentPlayer.id) : 100000;
  const canAffordAndFitLivestock =
    isBeforeRollPhase && livestockCount < 2 && (currentPlayer?.money ?? 0) >= livestockPrice;

  const closeInsuranceModal = () => {
    setShowInsuranceModal(false);
    setSelectedInsuranceTier(null);
  };

  return (
    <aside className="left-column">
      <div className={`decks-group ${mustDrawCard ? 'highlight-crops-box' : ''}`}>
        <span className="decks-heading">
          {mustDrawCard ? 'Træk kvartalskort!' : 'Kvartalskort'}
        </span>
        <div className="quarter-decks-grid">
          {QUARTER_DECKS.map((deck) => {
            const isTargetDeck = mustDrawCard && G?.activeQuarterCard === deck.id;
            return (
              <div
                key={deck.id}
                onClick={() => isTargetDeck && moves.drawQuarterCard(deck.id)}
                className={`card-stack ${deck.colorClass} ${isTargetDeck ? 'selectable-deck' : ''}`}
                title={
                  isTargetDeck
                    ? `Klik for at trække et kort fra ${deck.label}!`
                    : deck.label
                }
              >
                <div className="card-top">
                  <div className="card-pattern">
                    <span className="card-title">{deck.label}</span>
                    <span className="card-sub">LANDMANDSSPILLET</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className={`decks-group crops-group ${highlightCrops ? 'highlight-crops-box' : ''}`}>
        <span className="decks-heading">
          {isChoosingStartCrops
            ? `Vælg afgrøde (${currentPlayer.startingCrops.length}/3)`
            : isBuyingSowCrops
            ? `Køb afgrøde (${G.sowPointsAvailable} tilbage)`
            : isBuyingYearEndCrops
            ? `Køb afgrøde (${yearEndBought.length}/3)`
            : 'Afgrøder'}
        </span>
        <div className="crops-grid">
          {CROP_TYPES.map((crop) => {
            const alreadyChosenStart =
              isChoosingStartCrops && currentPlayer?.startingCrops?.includes(crop.id);
            const canClickStart = isChoosingStartCrops && !alreadyChosenStart;

            const sowTarget = isBuyingSowCrops
              ? findTargetFieldForSow(G, currentPlayer.id, crop.id)
              : null;
            const canClickSow = isBuyingSowCrops && sowTarget !== null;

            const alreadyChosenYearEnd =
              isYearEndMarket && yearEndBought.includes(crop.id);
            const canClickYearEnd =
              isBuyingYearEndCrops && !alreadyChosenYearEnd;

            const canClick = canClickStart || canClickSow || canClickYearEnd;
            const isDimmed =
              alreadyChosenStart || alreadyChosenYearEnd || (isBuyingSowCrops && !sowTarget);

            let tooltip = `Bunke: ${crop.label}`;
            if (alreadyChosenStart || alreadyChosenYearEnd) {
              tooltip = 'Du har allerede valgt denne afgrøde';
            } else if (canClickStart) {
              tooltip = `Klik for at lægge ${crop.label} gratis på din mark`;
            } else if (canClickYearEnd) {
              tooltip = `Klik for at købe ${crop.label} til næste mark`;
            } else if (canClickSow) {
              tooltip = sowTarget.isStacking
                ? `Klik for at stable endnu en ${crop.label} på din mark (${sowTarget.cost.toLocaleString()} kr.)`
                : `Klik for at så ${crop.label} på din tomme mark (${sowTarget.cost.toLocaleString()} kr.)`;
            } else if (isBuyingSowCrops) {
              tooltip = `Kan ikke vælges (kræver enten ${crop.label} på en mark, eller en tom mark + råd)`;
            }

            return (
              <div
                key={crop.id}
                onClick={() => {
                  if (canClickStart) moves.chooseStartingCrop(crop.id);
                  else if (canClickSow) moves.buyCropDuringSow(crop.id);
                  else if (canClickYearEnd) moves.buyYearEndCrop(crop.id);
                }}
                className={`crop-token-stack ${crop.colorClass} ${canClick ? 'selectable-crop' : ''} ${isDimmed ? 'used-crop' : ''}`}
                title={tooltip}
              >
                <span className="crop-icon">{crop.icon}</span>
                <span className="crop-name">{crop.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="decks-group" style={{ position: 'relative' }}>
        <span className="decks-heading">Øvrige kort</span>
        <div className="special-decks-list">
          <div className="single-card card-formand">
            <div className="card-pattern">
              <span className="card-badge">👑</span>
              <span className="card-title">FORMANDSKORT</span>
              <span className="card-sub">Særlig funktion</span>
            </div>
          </div>

          <div
            onClick={() => {
              if ((G?.phase === 'playing' || isYearEndInsurance) && isBeforeRollPhase) {
                setShowLivestockModal(false);
                setShowInsuranceModal(true);
              }
            }}
            className="card-stack card-forsikring"
            title="Klik for at se og tegne forsikring"
          >
            <div className="card-top">
              <div className="card-pattern">
                <span className="card-badge">🛡️</span>
                <span className="card-title">FORSIKRINGSKORT</span>
                <span className="card-sub">Bunke</span>
              </div>
            </div>
          </div>

          <div
            onClick={() => {
              if ((G?.phase === 'playing' || isYearEndMarket) && isBeforeRollPhase) {
                closeInsuranceModal();
                setShowLivestockModal(true);
              }
            }}
            className="card-stack card-dyr"
            title="Klik for at købe dyrebesætning"
          >
            <div className="card-top">
              <div className="card-pattern">
                <span className="card-badge">🐄</span>
                <span className="card-title">DYREBESÆTNING</span>
                <span className="card-sub">Bunke</span>
              </div>
            </div>
          </div>
        </div>
        {showLivestockModal && isBeforeRollPhase && (
          <div className="deck-confirm-popover">
            <div className="popover-title">🐄 Køb dyrebesætning</div>
            <p className="popover-text">
              Pris: <strong>{livestockPrice.toLocaleString()} kr.</strong>
              <br />
              <span>Du har {livestockCount} / 2 kort</span>
            </p>
            {livestockCount >= 2 ? (
              <p className="popover-warn">Du har allerede max (2/2)</p>
            ) : (currentPlayer?.money ?? 0) < livestockPrice ? (
              <p className="popover-warn">Du har ikke råd lige nu</p>
            ) : null}

            <div className="popover-actions">
              <button
                type="button"
                className="popover-buy-btn"
                disabled={!canAffordAndFitLivestock}
                onClick={() => {
                  moves.buyLivestock();
                  setShowLivestockModal(false);
                }}
              >
                KØB
              </button>
              <button
                type="button"
                className="popover-cancel-btn"
                onClick={() => setShowLivestockModal(false)}
              >
                AFVIS
              </button>
            </div>
          </div>
        )}

        {showInsuranceModal && isBeforeRollPhase && (
          <div className="insurance-modal-popover">
            <div className="insurance-modal-header">
              <span>🛡️ Tegn forsikring</span>
              <button
                type="button"
                className="popover-close-x"
                onClick={closeInsuranceModal}
                title="Luk vindue"
              >
                ✕
              </button>
            </div>

            <div className="insurance-current-bar">
              Din nuværende dækning:{' '}
              <strong>{(currentPlayer?.insurance ?? 0).toLocaleString()} kr.</strong>
            </div>

            <div className="insurance-tiers-list">
              {INSURANCE_TIERS.map((tier) => {
                const stockLeft = G?.insuranceStock?.[tier.id] ?? tier.stock;
                const canAfford = (currentPlayer?.money ?? 0) >= tier.price;
                const isAvailable = stockLeft > 0 && canAfford;
                const isSelected = selectedInsuranceTier?.id === tier.id;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={stockLeft <= 0}
                    onClick={() => setSelectedInsuranceTier(tier)}
                    className={`insurance-tier-row ${isSelected ? 'selected' : ''} ${!isAvailable ? 'unavailable' : ''}`}
                  >
                    <span className="tier-stock">{stockLeft}x</span>
                    <span className="tier-cov">{tier.coverage.toLocaleString()} kr.</span>
                    <span className="tier-price">Pris: {tier.price.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>

            {selectedInsuranceTier && (
              <div className="insurance-confirm-box">
                <p className="popover-text">
                  Vil du købe <strong>{selectedInsuranceTier.coverage.toLocaleString()} kr.</strong> dækning for{' '}
                  <strong>{selectedInsuranceTier.price.toLocaleString()} kr.</strong>?
                </p>
                {(currentPlayer?.money ?? 0) < selectedInsuranceTier.price && (
                  <p className="popover-warn">Du har ikke råd til dette bevis</p>
                )}
                <div className="popover-actions">
                  <button
                    type="button"
                    className="popover-buy-btn"
                    disabled={
                      (currentPlayer?.money ?? 0) < selectedInsuranceTier.price ||
                      (G?.insuranceStock?.[selectedInsuranceTier.id] ?? 0) <= 0
                    }
                    onClick={() => {
                      moves.buyInsurance(selectedInsuranceTier.id);
                      closeInsuranceModal();
                    }}
                  >
                    KØB
                  </button>
                  <button
                    type="button"
                    className="popover-cancel-btn"
                    onClick={() => setSelectedInsuranceTier(null)}
                  >
                    AFVIS
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
