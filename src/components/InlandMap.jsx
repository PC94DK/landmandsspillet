import { PROPERTIES, FORESTS } from '../boardData';
import { getNextPropertyCategory, getPropertyValuation } from '../gameLogic';
import { CROP_TYPES } from './CardDecks';
import { LandscapeSvg } from './LandscapeSvg';

function BuildingIllustration({ category }) {
  if (category === 'husmandssted') {
    return (
      <svg className="building-svg" viewBox="0 0 80 54">
        <polygon points="12,26 40,8 68,26" fill="#c0392b" stroke="#78281f" strokeWidth="2" />
        <rect x="52" y="10" width="6" height="12" fill="#922b21" />
        <rect x="16" y="26" width="48" height="22" fill="#e74c3c" stroke="#78281f" strokeWidth="1.5" />
        <rect x="35" y="34" width="10" height="14" fill="#f5cba7" />
        <rect x="22" y="32" width="8" height="8" fill="#fef9e7" stroke="#78281f" strokeWidth="1" />
        <rect x="50" y="32" width="8" height="8" fill="#fef9e7" stroke="#78281f" strokeWidth="1" />
      </svg>
    );
  }

  if (category === 'bondegaard') {
    return (
      <svg className="building-svg" viewBox="0 0 96 60">
        <polygon points="10,24 48,6 86,24" fill="#a93226" stroke="#641e16" strokeWidth="2" />
        <rect x="14" y="24" width="68" height="18" fill="#fdfefe" stroke="#7f8c8d" strokeWidth="1.5" />
        <rect x="24" y="28" width="8" height="8" fill="#d4efdf" stroke="#5d6d7e" strokeWidth="1" />
        <rect x="44" y="28" width="8" height="14" fill="#784212" />
        <rect x="64" y="28" width="8" height="8" fill="#d4efdf" stroke="#5d6d7e" strokeWidth="1" />
        <rect x="10" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
        <rect x="64" y="38" width="22" height="16" fill="#f2f4f4" stroke="#7f8c8d" strokeWidth="1.5" />
      </svg>
    );
  }

  if (category === 'herregaard') {
    return (
      <svg className="building-svg" viewBox="0 0 110 64">
        <polygon points="14,26 55,6 96,26" fill="#34495e" stroke="#1c2833" strokeWidth="2" />
        <polygon points="42,26 55,14 68,26" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="18" y="26" width="74" height="24" fill="#f7dc6f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="8" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="86" y="34" width="16" height="22" fill="#f9e79f" stroke="#b7950b" strokeWidth="1.5" />
        <rect x="50" y="36" width="10" height="14" fill="#7e5109" />
        <rect x="26" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="37" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="66" y="32" width="7" height="9" fill="#fef9e7" />
        <rect x="77" y="32" width="7" height="9" fill="#fef9e7" />
      </svg>
    );
  }

  return (
    <svg className="building-svg slot-svg" viewBox="0 0 120 76">
      <polygon points="12,24 22,4 32,24" fill="#2c3e50" />
      <polygon points="88,24 98,4 108,24" fill="#2c3e50" />
      <rect x="14" y="24" width="16" height="42" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <rect x="90" y="24" width="16" height="42" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <polygon points="48,20 60,2 72,20" fill="#2c3e50" />
      <rect x="30" y="28" width="60" height="38" fill="#fadbd8" stroke="#922b21" strokeWidth="1.5" />
      <rect x="52" y="20" width="16" height="46" fill="#f5b7b1" stroke="#922b21" strokeWidth="1.5" />
      <path d="M 54 66 L 54 52 A 6 6 0 0 1 66 52 L 66 66 Z" fill="#641e16" />
      <rect x="36" y="35" width="8" height="10" fill="#fef9e7" />
      <rect x="76" y="35" width="8" height="10" fill="#fef9e7" />
      <rect x="36" y="50" width="8" height="10" fill="#fef9e7" />
      <rect x="76" y="50" width="8" height="10" fill="#fef9e7" />
    </svg>
  );
}
export function InlandMap({ G, ctx, moves, isMyTurn }) {
  const isSelectingHomestead =
    isMyTurn && G?.phase === 'setup' && G?.setupStep === 'homestead';

  const currentPlayer = G?.players?.[ctx?.currentPlayer];
  const isSelectingUpgrade =
    isMyTurn && G?.phase === 'yearEnd' && G?.yearEndStep === 'upgrade';
  const myHomeProp = currentPlayer
    ? PROPERTIES.find((p) => p.id === currentPlayer.homesteadId)
    : null;
  const nextUpgradeCategory = myHomeProp
    ? getNextPropertyCategory(myHomeProp.category)
    : null;

  const isYearEndMarket =
    isMyTurn && G?.phase === 'yearEnd' && G?.yearEndStep === 'market';

  const canBuyForestPhase =
    isMyTurn &&
    ((G?.phase === 'playing' && G?.turnStep === 'roll') || isYearEndMarket) &&
    !G?.allFinished &&
    (currentPlayer?.markersLeft ?? 0) > 0;

  return (
    <div className="inland-map">
      <LandscapeSvg />

      {FORESTS.map((forest) => {
        const ownerId = G?.ownedForests?.[forest.id];
        const owner = ownerId !== undefined ? G.players[ownerId] : null;
        const canBuyThisForest =
          canBuyForestPhase && !owner && (currentPlayer?.money ?? 0) >= forest.value;
        const canSellThisForest =
          isYearEndMarket && ownerId === currentPlayer?.id;

        return (
          <div
            key={forest.id}
            onClick={() => {
              if (canBuyThisForest) moves.buyForest(forest.id);
              else if (canSellThisForest) moves.sellForestAtYearEnd(forest.id);
            }}
            className={`map-forest ${canBuyThisForest ? 'selectable-forest' : ''} ${canSellThisForest ? 'sellable-forest' : ''}`}
            style={{ left: `${forest.x}%`, top: `${forest.y}%` }}
            title={
              canSellThisForest
                ? `Klik for at SÆLGE din skov til banken for ${forest.value.toLocaleString()} kr.`
                : owner
                ? `Skov ejes af ${owner.name} (Værdi: ${forest.value.toLocaleString()} kr.)`
                : canBuyThisForest
                ? `Klik for at købe denne skov for ${forest.value.toLocaleString()} kr. (bruger 1 markeringsbrik)`
                : `Skov – Pris: ${forest.value.toLocaleString()} kr.`
            }
          >
            <svg className="forest-svg" viewBox="0 0 90 48">
              <circle cx="24" cy="28" r="16" fill="#1e8449" />
              <circle cx="64" cy="28" r="16" fill="#196f3d" />
              <circle cx="44" cy="20" r="19" fill="#239b56" />
              <polygon points="14,34 22,12 30,34" fill="#145a32" />
              <polygon points="58,34 66,10 74,34" fill="#145a32" />
            </svg>
            <span
              className="forest-price-tag"
              style={owner ? { borderColor: owner.color } : undefined}
            >
              {owner && (
                <span
                  className="inline-owner-marker"
                  style={{ backgroundColor: owner.color }}
                />
              )}
              {forest.value.toLocaleString()}
            </span>
          </div>
        );
      })}

      {PROPERTIES.map((prop) => {
        const ownerId = G?.ownedProperties?.[prop.id];
        const owner = ownerId !== undefined ? G.players[ownerId] : null;
        const canSelectAsHomestead =
          isSelectingHomestead && prop.category === 'husmandssted' && !owner;

        const canSelectAsUpgrade =
          isSelectingUpgrade &&
          prop.category === nextUpgradeCategory &&
          !owner;

        const isSelectableBuilding = canSelectAsHomestead || canSelectAsUpgrade;

        return (
          <div key={prop.id} className="property-cluster" style={{ left: `${prop.x}%`, top: `${prop.y}%` }}>
            {prop.fields.map((field, idx) => {
              const fieldKey = `${prop.id}-${idx}`;
              const cropData = G?.fieldCrops?.[fieldKey];
              const cropObj = cropData ? CROP_TYPES.find((c) => c.id === cropData.cropId) : null;
              const cropCount = cropData?.count || 1;
              const isRuined = Boolean(G?.ruinedFields?.[fieldKey]);

              return (
                <div
                  key={idx}
                  className={`organic-field soil-${field.soil} ${isRuined ? 'field-ruined' : ''}`}
                  style={{
                    transform: `translate(${field.dx}px, ${field.dy}px) rotate(${field.rot}deg)`,
                    borderColor: isRuined ? '#e84118' : owner ? owner.color : undefined,
                    borderWidth: owner || isRuined ? '2.5px' : undefined,
                  }}
                  title={isRuined ? 'Ødelagt mark resten af året!' : undefined}
                >
                  <span style={{ transform: `rotate(${-field.rot}deg)` }}>
                    {field.value.toLocaleString()}
                  </span>

                  {isRuined && (
                    <div
                      className="ruined-field-badge"
                      style={{ transform: `rotate(${-field.rot}deg)` }}
                    >
                      ❌
                    </div>
                  )}

                  {cropObj && !isRuined && (
                    <div
                      className={`placed-crop-chip ${cropObj.colorClass}`}
                      style={{ transform: `rotate(${-field.rot}deg)` }}
                      title={`Afgrøde: ${cropCount}x ${cropObj.label}`}
                    >
                      <span>{cropObj.icon}</span>
                      {cropCount > 1 && <span className="crop-stack-badge">{cropCount}x</span>}
                    </div>
                  )}
                </div>
              );
            })}

            <div
              onClick={() => {
                if (canSelectAsHomestead) moves.chooseStartingHomestead(prop.id);
                else if (canSelectAsUpgrade) moves.upgradeFarmAtYearEnd(prop.id);
              }}
              className={`building-anchor cat-${prop.category} ${isSelectableBuilding ? 'selectable-homestead' : ''}`}
              title={
                canSelectAsHomestead
                  ? 'Klik for at vælge dette husmandssted som din bopæl!'
                  : canSelectAsUpgrade
                  ? `Klik for at opgradere til ${prop.name} (${getPropertyValuation(prop.category).toLocaleString()} kr.)!`
                  : owner
                  ? `Ejes af ${owner.name}`
                  : prop.name
              }
            >
              {prop.labelAbove && (
                <span className="building-label label-top">
                  {owner && (
                    <span
                      className="inline-owner-marker"
                      style={{ backgroundColor: owner.color }}
                      title={`Bopæl for ${owner.name}`}
                    />
                  )}
                  {prop.name}
                </span>
              )}

              <BuildingIllustration category={prop.category} />

              {!prop.labelAbove && (
                <span className="building-label">
                  {owner && (
                    <span
                      className="inline-owner-marker"
                      style={{ backgroundColor: owner.color }}
                      title={`Bopæl for ${owner.name}`}
                    />
                  )}
                  {prop.name}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
