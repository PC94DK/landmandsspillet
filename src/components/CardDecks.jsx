import { findTargetFieldForSow, getPlayerLivestockPrice } from '../gameLogic';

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
  const currentPlayer = G?.players?.[ctx?.currentPlayer];
  const isChoosingStartCrops =
    isMyTurn && G?.phase === 'setup' && G?.setupStep === 'crops';
  const isBuyingSowCrops =
    isMyTurn && G?.phase === 'playing' && G?.turnStep === 'sowAction' && G?.sowPointsAvailable > 0;
  const mustDrawCard =
    isMyTurn && G?.phase === 'playing' && G?.turnStep === 'card';

    const livestockCount = currentPlayer?.livestockCount || 0;
const livestockPrice = currentPlayer ? getPlayerLivestockPrice(G, currentPlayer.id) : 100000;
const canBuyLivestock =
  isMyTurn &&
  G?.phase === 'playing' &&
  G?.turnStep === 'roll' &&
  !currentPlayer?.finishedYear &&
  !G?.allFinished &&
  livestockCount < 2 &&
  currentPlayer?.money >= livestockPrice;


  const highlightCrops = isChoosingStartCrops || isBuyingSowCrops;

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
                onClick={() => {
                  if (isTargetDeck) {
                    moves.drawQuarterCard(deck.id);
                  }
                }}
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
            : 'Afgrøder'}
        </span>
        <div className="crops-grid">
          {CROP_TYPES.map((crop) => {
            // Opstartsfase: 3 forskellige gratis afgrøder
            const alreadyChosenStart =
              isChoosingStartCrops && currentPlayer?.startingCrops?.includes(crop.id);
            const canClickStart = isChoosingStartCrops && !alreadyChosenStart;

            // Så-fase under spillet: Tjek om spilleren har en gyldig mark og råd
            const sowTarget = isBuyingSowCrops
              ? findTargetFieldForSow(G, currentPlayer.id, crop.id)
              : null;
            const canClickSow = isBuyingSowCrops && sowTarget !== null;

            const canClick = canClickStart || canClickSow;
            const isDimmed = alreadyChosenStart || (isBuyingSowCrops && !sowTarget);

            let tooltip = `Bunke: ${crop.label}`;
            if (alreadyChosenStart) {
              tooltip = 'Du har allerede valgt denne afgrøde i opstarten';
            } else if (canClickStart) {
              tooltip = `Klik for at lægge ${crop.label} gratis på din mark`;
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
                  if (canClickStart) {
                    moves.chooseStartingCrop(crop.id);
                  } else if (canClickSow) {
                    moves.buyCropDuringSow(crop.id);
                  }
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

      <div className="decks-group">
        <span className="decks-heading">Øvrige kort</span>
        <div className="special-decks-list">
          <div className="single-card card-formand">
            <div className="card-pattern">
              <span className="card-badge">👑</span>
              <span className="card-title">FORMANDSKORT</span>
              <span className="card-sub">Særlig funktion</span>
            </div>
          </div>

          <div className="card-stack card-forsikring">
            <div className="card-top">
              <div className="card-pattern">
                <span className="card-badge">🛡️</span>
                <span className="card-title">FORSIKRINGSKORT</span>
                <span className="card-sub">Bunke</span>
              </div>
            </div>
          </div>

                 <div
         onClick={() => canBuyLivestock && moves.buyLivestock()}
         className={`card-stack card-dyr ${canBuyLivestock ? 'selectable-deck' : ''}`}
         title={
           canBuyLivestock
             ? `Klik for at købe en dyrebesætning (${livestockPrice.toLocaleString()} kr.)`
             : livestockCount >= 2
             ? 'Du har allerede maksimum (2/2 dyrebesætninger)'
             : `Dyrebesætning (${livestockPrice.toLocaleString()} kr.) – kan købes før terningeslag`
         }
       >
         <div className="card-top">
           <div className="card-pattern">
             <span className="card-badge">🐄</span>
             <span className="card-title">DYREBESÆTNING</span>
             <span className="card-sub">
               {canBuyLivestock
                 ? `Køb (${livestockPrice.toLocaleString()} kr.)`
                 : `${livestockPrice.toLocaleString()} kr.`}
             </span>
           </div>
         </div>
       </div>

        </div>
      </div>
    </aside>

  );

}

