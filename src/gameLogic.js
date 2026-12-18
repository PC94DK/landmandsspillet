import { PROPERTIES, FORESTS, RED_DAYS, SOW_DAYS } from './boardData';
import quarterCards from './data/quarterCards.json';
import {
  applyCardEffect,
  resolveSavedCardsBeforeYearEnd,
  applyFreeSingleCrop,
  applyFloodResowCrop,
} from './logic/cardEngine';
import {
  PLAYER_CONFIG,
  QUARTER_NAMES,
  INSURANCE_TIERS,
  getQuarterForDay,
  getCropCostForProperty,
  getPlayerLivestockPrice,
  getPlayerTotalInsurance,
  getPropertyValuation,
  getLivestockUpkeepCost,
  getNextPropertyCategory,
  calculatePlayerNetWorth,
  countPlayerCrops,
  calculatePlayerHarvestDetails,
  clearPlayerCrops,
  findTargetFieldForSow,
  ruinCropFieldsForYear,
  removeCropTokens,
} from './logic/farmHelpers';

export {
  PLAYER_CONFIG,
  INSURANCE_TIERS,
  getQuarterForDay,
  getPlayerLivestockPrice,
  getPlayerTotalInsurance,
  getPropertyValuation,
  getNextPropertyCategory,
  calculatePlayerNetWorth,
  countPlayerCrops,
  calculatePlayerHarvestDetails,
  findTargetFieldForSow,
  ruinCropFieldsForYear,
  removeCropTokens,
};

function completeFieldTurn(G, ctx, events) {
  const player = G.players[ctx.currentPlayer];
  G.activeQuarterCard = null;
  G.sowPointsAvailable = 0;

  if (G.pendingExtraRoll) {
    G.pendingExtraRoll = false;
    G.extraRoll = true;
    G.turnStep = 'roll';
    G.log.unshift(`🔥 ${player.name} har sit ekstra slag fra 6'eren!`);
  } else {
    G.extraRoll = false;
    G.turnStep = 'roll';
    events.endTurn();
  }
}
export const Landmandsspillet = {
  name: 'landmandsspillet',

  setup: ({ ctx }, setupData) => {
    const customNames = setupData?.playerNames || [];
    const players = {};

    for (let i = 0; i < ctx.numPlayers; i++) {
      const id = String(i);
      const cfg = PLAYER_CONFIG[i];
      const chosenName = customNames[i]?.trim() || cfg.defaultName;

      players[id] = {
        id,
        name: `${chosenName} (${cfg.colorName})`,
        shortName: chosenName,
        color: cfg.color,
        position: 0,
        money: 200000,
        insurance: 200000,
        insurancePolicies: [
          {
            tierId: 'ins_200',
            coverage: 200000,
            price: 10000,
            isFreeStarter: true,
            renewSelected: true,
          },
        ],
        year: 1,
        finishedYear: false,
        hasHarvestedThisYear: false,
        markersLeft: 4,
        homesteadId: null,
        startingCrops: [],
        yearEndCropsBought: [],
        livestockCount: 0,
        savedCards: [],
      };
    }

    return {
      players,
      phase: 'setup',
      setupStep: 'rollOrder',
      setupCompletedIds: [],
      turnStep: 'roll',
      pendingExtraRoll: false,
      sowPointsAvailable: 0,
      activeQuarterCard: null,
      drawnCard: null,
      drawnCardQuarter: null,
      drawnCardDice: null,
      cardSubMode: null,
      cardCropsBought: [],
      usedCardIds: { q1: [], q2: [], q3: [], q4: [] },
      ownedProperties: {},
      ownedForests: {},
      fieldCrops: {},
      ruinedFields: {},
      insuranceStock: Object.fromEntries(
        INSURANCE_TIERS.map((t) => [
          t.id,
          t.id === 'ins_200' ? Math.max(0, t.stock - ctx.numPlayers) : t.stock,
        ])
      ),
      lastDice: null,
      lastCropDice: null,
      extraRoll: false,
      firstFinisherId: null,
      allFinished: false,
      yearEndStep: null,
      yearEndRolls: {},
      yearEndContenders: Object.keys(players),
      yearStarterId: '0',
      yearEndCompletedIds: [],
      winnerId: null,
      log: [`🎲 Opstart: Slå med hvid terning om hvem der starter – ${players['0'].name} slår først!`],
    };
  },

  turn: {
    onBegin: ({ G, ctx, events }) => {
      if (G.phase === 'setup' || G.phase === 'yearEnd' || G.phase === 'gameOver') return;

      const player = G.players[ctx.currentPlayer];
      const allDone = Object.values(G.players).every((p) => p.finishedYear);

      if (allDone) {
        G.allFinished = true;
      } else if (player.finishedYear) {
        events.endTurn();
      } else {
        G.turnStep = 'roll';
      }
    },
  },
  moves: {
    setPlayerName: ({ G }, playerId, newName) => {
      const player = G.players[playerId];
      const cfg = PLAYER_CONFIG[Number(playerId)];
      if (player && newName?.trim()) {
        player.shortName = newName.trim();
        player.name = `${newName.trim()} (${cfg.colorName})`;
      }
    },

    rollSetupOrder: ({ G, ctx, random, events }) => {
      if (G.phase !== 'setup' || G.setupStep !== 'rollOrder') return;

      const playerId = ctx.currentPlayer;
      if (!G.yearEndContenders.includes(playerId)) return;

      const player = G.players[playerId];
      const dice = random.D6();
      G.lastDice = dice;
      G.yearEndRolls[playerId] = dice;

      const idx = G.yearEndContenders.indexOf(playerId);
      if (idx + 1 < G.yearEndContenders.length) {
        const nextId = G.yearEndContenders[idx + 1];
        G.log.unshift(`🎲 ${player.name} slog ${dice}. Nu skal ${G.players[nextId].name} slå.`);
        events.endTurn({ next: nextId });
        if (G.log.length > 7) G.log.pop();
        return;
      }

      const maxRoll = Math.max(...G.yearEndContenders.map((id) => G.yearEndRolls[id]));
      const tiedWinners = G.yearEndContenders.filter((id) => G.yearEndRolls[id] === maxRoll);

      if (tiedWinners.length > 1) {
        G.yearEndContenders = tiedWinners;
        G.yearEndRolls = {};
        const names = tiedWinners.map((id) => G.players[id].shortName).join(' og ');
        G.log.unshift(
          `⚖️ Uafgjort med ${maxRoll}! Omslag mellem ${names} – ${G.players[tiedWinners[0]].name} slår først.`
        );
        events.endTurn({ next: tiedWinners[0] });
      } else {
        const starterId = tiedWinners[0];
        G.yearStarterId = starterId;
        G.setupStep = 'homestead';
        G.setupCompletedIds = [];
        G.yearEndRolls = {};
        G.yearEndContenders = [];
        G.log.unshift(
          `👑 ${G.players[starterId].name} slog højest (${maxRoll}) og vælger husmandssted først!`
        );
        events.endTurn({ next: starterId });
      }

      if (G.log.length > 7) G.log.pop();
    },

    chooseStartingHomestead: ({ G, ctx }, propId) => {
      if (G.phase !== 'setup' || G.setupStep !== 'homestead') return;

      const prop = PROPERTIES.find((p) => p.id === propId);
      if (!prop || prop.category !== 'husmandssted') return;
      if (G.ownedProperties[propId]) return;

      const player = G.players[ctx.currentPlayer];
      G.ownedProperties[propId] = player.id;
      player.homesteadId = propId;
      player.markersLeft -= 1;

      G.setupStep = 'crops';
      G.log.unshift(
        `🏡 ${player.name} valgte et husmandssted (+ 3 marker). Vælg nu 3 forskellige afgrøder!`
      );
      if (G.log.length > 7) G.log.pop();
    },

    chooseStartingCrop: ({ G, ctx, events }, cropId) => {
      if (G.phase !== 'setup' || G.setupStep !== 'crops') return;

      const player = G.players[ctx.currentPlayer];
      if (!player.homesteadId) return;
      if (player.startingCrops.includes(cropId)) return;

      const fieldIndex = player.startingCrops.length;
      const fieldKey = `${player.homesteadId}-${fieldIndex}`;

      player.startingCrops.push(cropId);
      G.fieldCrops[fieldKey] = { cropId, count: 1 };

      if (player.startingCrops.length < 3) {
        const left = 3 - player.startingCrops.length;
        G.log.unshift(
          `🌾 ${player.name} lagde ${cropId} på mark #${fieldIndex + 1} (${left} tilbage).`
        );
      } else {
        if (!G.setupCompletedIds) G.setupCompletedIds = [];
        G.setupCompletedIds.push(player.id);

        if (G.setupCompletedIds.length >= ctx.numPlayers) {
          const starterId = G.yearStarterId || '0';
          G.phase = 'playing';
          G.setupStep = null;
          G.turnStep = 'roll';
          G.lastDice = null;
          G.log.unshift(
            `🎲 Alle er klar! Spillet starter – ${G.players[starterId].name} må slå med terningen!`
          );
          events.endTurn({ next: starterId });
        } else {
          G.setupStep = 'homestead';
          const nextId = String((Number(ctx.currentPlayer) + 1) % ctx.numPlayers);
          G.log.unshift(
            `✅ ${player.name} er klar! Nu skal ${G.players[nextId].name} vælge husmandssted.`
          );
          events.endTurn({ next: nextId });
        }
      }

      if (G.log.length > 7) G.log.pop();
    },
    buyLivestock: ({ G, ctx }) => {
      const isAllowedPhase =
        (G.phase === 'playing' && G.turnStep === 'roll') ||
        (G.phase === 'yearEnd' && G.yearEndStep === 'market');
      if (!isAllowedPhase) return;

      const player = G.players[ctx.currentPlayer];
      if (G.phase === 'playing' && (player.finishedYear || G.allFinished)) return;

      const currentCount = player.livestockCount || 0;
      if (currentCount >= 2) return;

      const price = getPlayerLivestockPrice(G, player.id);
      if (player.money < price) return;

      player.money -= price;
      player.livestockCount = currentCount + 1;

      G.log.unshift(
        `🐄 ${player.name} købte en dyrebesætning for ${price.toLocaleString()} kr. (${player.livestockCount}/2).`
      );
      if (G.log.length > 7) G.log.pop();
    },

    buyForest: ({ G, ctx }, forestId) => {
      const isAllowedPhase =
        (G.phase === 'playing' && G.turnStep === 'roll') ||
        (G.phase === 'yearEnd' && G.yearEndStep === 'market');
      if (!isAllowedPhase) return;

      const player = G.players[ctx.currentPlayer];
      if (G.phase === 'playing' && (player.finishedYear || G.allFinished)) return;
      if ((player.markersLeft ?? 0) <= 0) return;
      if (G.ownedForests[forestId] !== undefined) return;

      const forest = FORESTS.find((f) => f.id === forestId);
      if (!forest) return;
      if (player.money < forest.value) return;

      player.money -= forest.value;
      player.markersLeft -= 1;
      G.ownedForests[forestId] = player.id;

      const ownedCount = Object.values(G.ownedForests).filter((id) => id === player.id).length;
      G.log.unshift(
        `🌲 ${player.name} købte en skov for ${forest.value.toLocaleString()} kr. (${ownedCount} skov(e) ejet).`
      );
      if (G.log.length > 7) G.log.pop();
    },

    sellForestAtYearEnd: ({ G, ctx }, forestId) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'market') return;

      const player = G.players[ctx.currentPlayer];
      if (G.ownedForests[forestId] !== player.id) return;

      const forest = FORESTS.find((f) => f.id === forestId);
      if (!forest) return;

      delete G.ownedForests[forestId];
      player.money += forest.value;
      player.markersLeft = Math.min(4, (player.markersLeft ?? 0) + 1);

      G.log.unshift(
        `🌲💰 ${player.name} solgte en skov til banken for ${forest.value.toLocaleString()} kr.`
      );
      if (G.log.length > 7) G.log.pop();
    },

    buyYearEndCrop: ({ G, ctx }, cropId) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'market') return;

      const player = G.players[ctx.currentPlayer];
      if (!player.yearEndCropsBought) player.yearEndCropsBought = [];
      if (player.yearEndCropsBought.length >= 3) return;
      if (player.yearEndCropsBought.includes(cropId)) return;

      const homeProp = PROPERTIES.find((p) => p.id === player.homesteadId);
      if (!homeProp) return;

      const cost = getCropCostForProperty(homeProp.category);
      if (player.money < cost) return;

      const fieldIndex = player.yearEndCropsBought.length;
      const fieldKey = `${homeProp.id}-${fieldIndex}`;

      player.money -= cost;
      player.yearEndCropsBought.push(cropId);
      G.fieldCrops[fieldKey] = { cropId, count: 1 };

      G.log.unshift(
        `🌾 ${player.name} købte ${cropId} til mark #${fieldIndex + 1} for ${cost.toLocaleString()} kr.`
      );
      if (G.log.length > 7) G.log.pop();
    },

    finishYearEndMarket: ({ G, ctx }) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'market') return;

      const player = G.players[ctx.currentPlayer];
      if (player.insurancePolicies) {
        player.insurancePolicies.forEach((pol) => {
          pol.renewSelected = true;
          pol.alreadyPaidThisYearEnd = false;
        });
      }
      G.yearEndStep = 'insurance';
    },

    buyInsurance: ({ G, ctx }, tierId) => {
      const isAllowedPhase =
        (G.phase === 'playing' && G.turnStep === 'roll') ||
        (G.phase === 'yearEnd' && G.yearEndStep === 'insurance');
      if (!isAllowedPhase) return;

      const player = G.players[ctx.currentPlayer];
      if (G.phase === 'playing' && (player.finishedYear || G.allFinished)) return;

      const tier = INSURANCE_TIERS.find((t) => t.id === tierId);
      if (!tier) return;

      const available = G.insuranceStock?.[tierId] ?? 0;
      if (available <= 0) return;
      if (player.money < tier.price) return;

      player.money -= tier.price;
      G.insuranceStock[tierId] = available - 1;

      if (!player.insurancePolicies) player.insurancePolicies = [];
      player.insurancePolicies.push({
        tierId: tier.id,
        coverage: tier.coverage,
        price: tier.price,
        isFreeStarter: false,
        renewSelected: true,
        alreadyPaidThisYearEnd: G.phase === 'yearEnd',
      });

      player.insurance = getPlayerTotalInsurance(player);

      G.log.unshift(
        `🛡️ ${player.name} tegnede forsikring (+${tier.coverage.toLocaleString()} kr.) for ${tier.price.toLocaleString()} kr. (I alt dækket: ${player.insurance.toLocaleString()} kr.).`
      );
      if (G.log.length > 7) G.log.pop();
    },
    harvestCrops: ({ G, ctx }) => {
      if (G.phase !== 'playing' || G.turnStep !== 'roll') return;

      const player = G.players[ctx.currentPlayer];
      if (player.finishedYear || G.allFinished) return;
      if (player.hasHarvestedThisYear) return;
      if (getQuarterForDay(player.position) !== 'q3') return;

      const cropCount = countPlayerCrops(G, player.id);
      if (cropCount <= 0) return;

      const { total: payout } = calculatePlayerHarvestDetails(G, player.id);
      clearPlayerCrops(G, player.id);
      player.money += payout;
      player.hasHarvestedThisYear = true;

      G.log.unshift(
        `🚜 ${player.name} høstede ${cropCount} afgrøde(r) og solgte dem til banken for ${payout.toLocaleString()} kr.!`
      );
      if (G.log.length > 7) G.log.pop();
    },

    rollAndMove: ({ G, ctx, random, events }) => {
      if (G.phase !== 'playing' || G.turnStep !== 'roll') return;

      const player = G.players[ctx.currentPlayer];
      if (player.finishedYear || G.allFinished) return;

      const dice = random.D6();
      G.lastDice = dice;
      G.pendingExtraRoll = dice === 6;
      const nextPos = player.position + dice;

      if (nextPos >= 82 && !player.hasHarvestedThisYear) {
        const lostCount = countPlayerCrops(G, player.id);
        clearPlayerCrops(G, player.id);
        player.hasHarvestedThisYear = true;

        if (lostCount > 0) {
          G.log.unshift(
            `🍂 ${player.name} nåede 4. kvartal uden at høste og mistede ${lostCount} uhøstede afgrøde(r)!`
          );
        }
      }

      if (nextPos > 108) {
        player.position = 109;
        player.finishedYear = true;
        G.extraRoll = false;
        G.pendingExtraRoll = false;

        if (!G.firstFinisherId) {
          G.firstFinisherId = player.id;
          player.money += 100000;
          G.log.unshift(
            `🏆 ${player.name} slog ${dice}, kom først i mål på 4. KVARTAL og fik 100.000 kr.!`
          );
        } else {
          G.log.unshift(`🏁 ${player.name} slog ${dice} og kom i mål på 4. KVARTAL!`);
        }

        if (Object.values(G.players).every((p) => p.finishedYear)) {
          G.allFinished = true;
          resolveSavedCardsBeforeYearEnd(G);
          G.phase = 'yearEnd';
          G.yearEndStep = 'rollOrder';
          G.yearEndRolls = {};
          G.yearEndContenders = Object.keys(G.players);
          const firstRoller = G.players[G.yearEndContenders[0]];
          G.log.unshift(
            `🎲 Alle er i mål! Slå om startrækkefølge – ${firstRoller.name} slår først.`
          );
          events.endTurn({ next: G.yearEndContenders[0] });
        } else {
          events.endTurn();
        }
        if (G.log.length > 7) G.log.pop();
        return;
      }

      player.position = nextPos;
      const isSowDay = SOW_DAYS.includes(nextPos) && !player.hasHarvestedThisYear;
      const isRedDay = RED_DAYS.includes(nextPos);

      if (isSowDay && isRedDay) {
        G.turnStep = 'sow';
        G.log.unshift(
          `🌱🟥 ${player.name} landede på dag ${nextPos} (Så-felt + rødt felt)! Slå med grøn terning eller spring over.`
        );
      } else if (isSowDay) {
        G.turnStep = 'sow';
        G.log.unshift(
          `🌱 ${player.name} landede på så-felt (dag ${nextPos})! Slå med grøn terning eller spring over.`
        );
      } else if (isRedDay) {
        const q = getQuarterForDay(nextPos);
        G.turnStep = 'card';
        G.activeQuarterCard = q;
        G.log.unshift(
          `🟥 ${player.name} landede på rødt felt (dag ${nextPos})! Træk et kort fra ${QUARTER_NAMES[q]}.`
        );
      } else {
        G.log.unshift(
          `${player.name} slog ${dice}${dice === 6 ? ' (EKSTRA SLAG!)' : ''} og rykkede til dag ${nextPos}`
        );
        completeFieldTurn(G, ctx, events);
      }

      if (G.log.length > 7) G.log.pop();
    },
    rollCropDice: ({ G, ctx, random, events }) => {
      if (G.phase !== 'playing' || G.turnStep !== 'sow') return;

      const player = G.players[ctx.currentPlayer];
      const faces = '1,1,2,2,3,3'.split(',').map(Number);
      const cropRoll = faces[random.Die(6) - 1];
      G.lastCropDice = cropRoll;

      const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === player.id);
      const minFieldCost =
        ownedProps.length > 0
          ? Math.min(...ownedProps.map((p) => getCropCostForProperty(p.category)))
          : 10000;
      const totalMinCost = minFieldCost * cropRoll;

      if (player.money < totalMinCost) {
        G.log.unshift(
          `💸 ${player.name} slog ${cropRoll}, men har ikke råd til alle ${cropRoll} afgrøder (kræver ${totalMinCost.toLocaleString()} kr.).`
        );
        const isAlsoRedDay = RED_DAYS.includes(player.position);
        if (isAlsoRedDay) {
          const q = getQuarterForDay(player.position);
          G.turnStep = 'card';
          G.activeQuarterCard = q;
          G.log.unshift(`🟥 Træk nu et kort fra ${QUARTER_NAMES[q]}!`);
        } else {
          completeFieldTurn(G, ctx, events);
        }
      } else {
        G.sowPointsAvailable = cropRoll;
        G.turnStep = 'sowAction';
        G.log.unshift(
          `🌱 ${player.name} slog ${cropRoll} med såterningen! Køb alle ${cropRoll} afgrøder eller spring over.`
        );
      }

      if (G.log.length > 7) G.log.pop();
    },

    buyCropDuringSow: ({ G, ctx, events }, cropId) => {
      if (G.phase !== 'playing' || G.turnStep !== 'sowAction') return;
      if (G.sowPointsAvailable <= 0) return;

      const player = G.players[ctx.currentPlayer];
      const target = findTargetFieldForSow(G, player.id, cropId);
      if (!target) return;

      player.money -= target.cost;
      const existing = G.fieldCrops[target.fieldKey];

      if (existing) {
        existing.count += 1;
        G.log.unshift(
          `🌾 ${player.name} købte ${cropId} for ${target.cost.toLocaleString()} kr. (nu ${existing.count}x på marken).`
        );
      } else {
        G.fieldCrops[target.fieldKey] = { cropId, count: 1 };
        G.log.unshift(
          `🌾 ${player.name} såede ny ${cropId} på tom mark for ${target.cost.toLocaleString()} kr.`
        );
      }

      G.sowPointsAvailable -= 1;

      const allCropIds = ['hvede', 'byg', 'rug', 'havre', 'roer', 'kartofler'];
      const canAffordMore = allCropIds.some(
        (id) => findTargetFieldForSow(G, player.id, id) !== null
      );

      if (G.sowPointsAvailable === 0 || !canAffordMore) {
        if (G.sowPointsAvailable > 0 && !canAffordMore) {
          G.log.unshift(`💸 ${player.name} har ikke råd til flere afgrøder.`);
        }
        G.sowPointsAvailable = 0;

        const isAlsoRedDay = RED_DAYS.includes(player.position);
        if (isAlsoRedDay) {
          const q = getQuarterForDay(player.position);
          G.turnStep = 'card';
          G.activeQuarterCard = q;
          G.log.unshift(
            `🟥 Såning færdig på dag ${player.position}! Træk nu et kort fra ${QUARTER_NAMES[q]}.`
          );
        } else {
          completeFieldTurn(G, ctx, events);
        }
      }

      if (G.log.length > 7) G.log.pop();
    },

    finishSowAction: ({ G, ctx, events }) => {
      if (G.phase !== 'playing' || (G.turnStep !== 'sow' && G.turnStep !== 'sowAction')) return;

      const player = G.players[ctx.currentPlayer];
      const isAlsoRedDay = RED_DAYS.includes(player.position);

      G.sowPointsAvailable = 0;

      if (isAlsoRedDay) {
        const q = getQuarterForDay(player.position);
        G.turnStep = 'card';
        G.activeQuarterCard = q;
        G.log.unshift(
          `🟥 Såning sprunget over/afsluttet på dag ${player.position}. Træk nu kort fra ${QUARTER_NAMES[q]}!`
        );
      } else {
        G.log.unshift(`⏭️ ${player.name} valgte ikke at købe afgrøder.`);
        completeFieldTurn(G, ctx, events);
      }

      if (G.log.length > 7) G.log.pop();
    },

    drawQuarterCard: ({ G, random }, quarterId) => {
      if (G.phase !== 'playing' || G.turnStep !== 'card') return;
      if (quarterId !== G.activeQuarterCard) return;

      const allCards = quarterCards[quarterId] || [];
      if (allCards.length === 0) return;

      const used = G.usedCardIds?.[quarterId] || [];
      let pool = allCards.filter((c) => !used.includes(c.id));
      if (pool.length === 0) {
        G.usedCardIds[quarterId] = [];
        pool = allCards;
      }

      const picked = pool[random.Die(pool.length) - 1];
      G.usedCardIds[quarterId].push(picked.id);
      G.drawnCard = picked;
      G.drawnCardQuarter = quarterId;
      G.drawnCardDice = null;
      G.cardSubMode = null;
      G.cardCropsBought = [];
    },

    rollDrawnCardDice: ({ G, random }) => {
      if (!G.drawnCard || G.drawnCard.effect?.type !== 'diceGain') return;
      if (G.drawnCardDice !== null) return;
      const dice = random.D6();
      G.lastDice = dice;
      G.drawnCardDice = dice;
    },

    resolveDrawnCard: ({ G, ctx, events }) => {
      const card = G.drawnCard;
      if (!card) return;

      const player = G.players[ctx.currentPlayer];

      if (card.effect?.type === 'diceGain') {
        if (G.drawnCardDice === null) return;
        const payout = G.drawnCardDice * card.effect.perPip;
        player.money += payout;
        G.log.unshift(
          `🎲 ${player.name}: ${card.title} – slog ${G.drawnCardDice} og modtog ${payout.toLocaleString()} kr.!`
        );
        G.drawnCard = null;
        G.drawnCardQuarter = null;
        G.drawnCardDice = null;
        completeFieldTurn(G, ctx, events);
        if (G.log.length > 7) G.log.pop();
        return;
      }

      const status = applyCardEffect(G, ctx, card);
      if (status === 'done') {
        G.drawnCard = null;
        G.drawnCardQuarter = null;
        G.drawnCardDice = null;
        completeFieldTurn(G, ctx, events);
      }
      if (G.log.length > 7) G.log.pop();
    },

    pickCardCrop: ({ G, ctx, events }, cropId) => {
      const player = G.players[ctx.currentPlayer];

      if (G.cardSubMode === 'freeSingleCrop') {
        const ok = applyFreeSingleCrop(G, player.id, cropId);
        if (!ok) return;
        G.log.unshift(`☀️ ${player.name} tog gratis ${cropId} på sin mark.`);
        G.drawnCard = null;
        G.drawnCardQuarter = null;
        G.cardSubMode = null;
        completeFieldTurn(G, ctx, events);
      } else if (G.cardSubMode === 'floodResow') {
        const cost = applyFloodResowCrop(G, player.id, cropId);
        if (cost === false) return;
        G.log.unshift(`🌊 ${player.name} såede ny ${cropId} for ${cost.toLocaleString()} kr.`);
      }

      if (G.log.length > 7) G.log.pop();
    },

    finishCardSubMode: ({ G, ctx, events }) => {
      if (G.cardSubMode !== 'floodResow') return;
      G.drawnCard = null;
      G.drawnCardQuarter = null;
      G.cardSubMode = null;
      G.cardCropsBought = [];
      completeFieldTurn(G, ctx, events);
    },
    rollYearEndOrder: ({ G, ctx, random, events }) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'rollOrder') return;

      const playerId = ctx.currentPlayer;
      if (!G.yearEndContenders.includes(playerId)) return;

      const player = G.players[playerId];
      const dice = random.D6();
      G.lastDice = dice;
      G.yearEndRolls[playerId] = dice;

      const idx = G.yearEndContenders.indexOf(playerId);
      if (idx + 1 < G.yearEndContenders.length) {
        const nextId = G.yearEndContenders[idx + 1];
        G.log.unshift(`🎲 ${player.name} slog ${dice}. Nu skal ${G.players[nextId].name} slå.`);
        events.endTurn({ next: nextId });
        if (G.log.length > 7) G.log.pop();
        return;
      }

      const maxRoll = Math.max(...G.yearEndContenders.map((id) => G.yearEndRolls[id]));
      const tiedWinners = G.yearEndContenders.filter((id) => G.yearEndRolls[id] === maxRoll);

      if (tiedWinners.length > 1) {
        G.yearEndContenders = tiedWinners;
        G.yearEndRolls = {};
        const names = tiedWinners.map((id) => G.players[id].shortName).join(' og ');
        G.log.unshift(
          `⚖️ Uafgjort med ${maxRoll}! Omslag mellem ${names} – ${G.players[tiedWinners[0]].name} slår først.`
        );
        events.endTurn({ next: tiedWinners[0] });
      } else {
        const starterId = tiedWinners[0];
        G.yearStarterId = starterId;
        G.yearEndStep = 'upgrade';
        G.yearEndRolls = {};
        G.yearEndContenders = [];
        G.yearEndCompletedIds = [];
        G.ruinedFields = {};
        G.log.unshift(
          `👑 ${G.players[starterId].name} slog højest (${maxRoll}) og starter årsskiftet!`
        );
        events.endTurn({ next: starterId });
      }

      if (G.log.length > 7) G.log.pop();
    },

    keepCurrentFarmAtYearEnd: ({ G, ctx }) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'upgrade') return;

      const player = G.players[ctx.currentPlayer];
      const homeProp = PROPERTIES.find((p) => p.id === player.homesteadId);
      const count = player.livestockCount || 0;

      if (count > 0 && homeProp) {
        const unitCost = getLivestockUpkeepCost(homeProp.category);
        const totalCost = count * unitCost;
        player.money -= totalCost;
        G.log.unshift(
          `🐄 ${player.name} beholdt sin gård og betalte ${totalCost.toLocaleString()} kr. i fast omkostning for ${count} dyrebesætning(er).`
        );
      } else {
        G.log.unshift(`🏡 ${player.name} beholdt sin gård (ingen dyreomkostninger).`);
      }

      G.yearEndStep = 'market';
      player.yearEndCropsBought = [];
      if (G.log.length > 7) G.log.pop();
    },

    upgradeFarmAtYearEnd: ({ G, ctx }, targetPropId) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'upgrade') return;

      const player = G.players[ctx.currentPlayer];
      const oldProp = PROPERTIES.find((p) => p.id === player.homesteadId);
      const newProp = PROPERTIES.find((p) => p.id === targetPropId);
      if (!oldProp || !newProp) return;

      const expectedNextCat = getNextPropertyCategory(oldProp.category);
      if (newProp.category !== expectedNextCat) return;
      if (G.ownedProperties[targetPropId]) return;

      const oldLivestockCount = player.livestockCount || 0;
      const livestockRefund = oldLivestockCount * getPlayerLivestockPrice(G, player.id);
      const oldFarmValue = getPropertyValuation(oldProp.category);
      const newFarmPrice = getPropertyValuation(newProp.category);

      const totalAvailableFunds = player.money + livestockRefund + oldFarmValue;
      if (totalAvailableFunds < newFarmPrice) return;

      player.money = totalAvailableFunds - newFarmPrice;
      player.livestockCount = 0;

      oldProp.fields.forEach((_, idx) => {
        delete G.fieldCrops[`${oldProp.id}-${idx}`];
      });
      delete G.ownedProperties[oldProp.id];

      G.ownedProperties[newProp.id] = player.id;
      player.homesteadId = newProp.id;

      if (newProp.category === 'slot') {
        G.winnerId = player.id;
        G.phase = 'gameOver';
        G.log.unshift(`🏰🏆 ${player.name} HAR KØBT SLOTTET OG VUNDET LANDMANDSSPILLET!`);
        return;
      }

      const netDiff = newFarmPrice - oldFarmValue - livestockRefund;
      G.log.unshift(
        `🏰 ${player.name} opgraderede til ${newProp.name} (netto ${netDiff >= 0 ? '-' : '+'}${Math.abs(netDiff).toLocaleString()} kr.)!`
      );

      G.yearEndStep = 'market';
      player.yearEndCropsBought = [];
      if (G.log.length > 7) G.log.pop();
    },

    toggleYearEndPolicyRenewal: ({ G, ctx }, policyIndex) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'insurance') return;

      const player = G.players[ctx.currentPlayer];
      const pol = player?.insurancePolicies?.[policyIndex];
      if (!pol || pol.alreadyPaidThisYearEnd) return;

      pol.renewSelected = !pol.renewSelected;
    },

    confirmYearEndInsurance: ({ G, ctx, events }) => {
      if (G.phase !== 'yearEnd' || G.yearEndStep !== 'insurance') return;

      const player = G.players[ctx.currentPlayer];
      const policies = player.insurancePolicies || [];

      const totalRenewalCost = policies.reduce((sum, pol) => {
        if (pol.alreadyPaidThisYearEnd || !pol.renewSelected) return sum;
        return sum + pol.price;
      }, 0);

      if (player.money < totalRenewalCost) return;

      player.money -= totalRenewalCost;
      const keptPolicies = [];

      policies.forEach((pol) => {
        if (pol.alreadyPaidThisYearEnd || pol.renewSelected) {
          keptPolicies.push({
            ...pol,
            isFreeStarter: false,
            renewSelected: true,
            alreadyPaidThisYearEnd: false,
          });
        } else {
          G.insuranceStock[pol.tierId] = (G.insuranceStock[pol.tierId] ?? 0) + 1;
        }
      });

      player.insurancePolicies = keptPolicies;
      player.insurance = getPlayerTotalInsurance(player);

      G.log.unshift(
        `🛡️ ${player.name} bekræftede forsikring (${player.insurance.toLocaleString()} kr. dækning, betalte ${totalRenewalCost.toLocaleString()} kr.).`
      );

      if (!G.yearEndCompletedIds) G.yearEndCompletedIds = [];
      G.yearEndCompletedIds.push(player.id);

      if (G.yearEndCompletedIds.length < ctx.numPlayers) {
        const nextId = String((Number(ctx.currentPlayer) + 1) % ctx.numPlayers);
        G.yearEndStep = 'upgrade';
        G.log.unshift(`➡️ Nu er det ${G.players[nextId].name}s tur til årsskifte.`);
        events.endTurn({ next: nextId });
      } else {
        Object.values(G.players).forEach((p) => {
          p.position = 0;
          p.finishedYear = false;
          p.hasHarvestedThisYear = false;
          p.yearEndCropsBought = [];
          p.year += 1;
        });

        const starterId = G.yearStarterId || '0';
        const nextYear = G.players['0'].year;
        G.ruinedFields = {};
        G.firstFinisherId = null;
        G.allFinished = false;
        G.phase = 'playing';
        G.yearEndStep = null;
        G.yearEndCompletedIds = [];
        G.lastDice = null;
        G.lastCropDice = null;
        G.extraRoll = false;
        G.pendingExtraRoll = false;
        G.turnStep = 'roll';
        G.log.unshift(
          `🌱 År ${nextYear} er startet! ${G.players[starterId].name} slår det første slag fra START.`
        );
        events.endTurn({ next: starterId });
      }

      if (G.log.length > 7) G.log.pop();
    },
  },
};
