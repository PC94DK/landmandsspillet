import { PROPERTIES, RED_DAYS, SOW_DAYS } from './boardData';

export const PLAYER_CONFIG = [
  { id: '0', defaultName: 'Spiller 1', colorName: 'Rød', color: '#e84118' },
  { id: '1', defaultName: 'Spiller 2', colorName: 'Blå', color: '#0097e6' },
  { id: '2', defaultName: 'Spiller 3', colorName: 'Gul', color: '#fbc531' },
  { id: '3', defaultName: 'Spiller 4', colorName: 'Grøn', color: '#44bd32' },
];

export function getQuarterForDay(day) {
  if (day >= 1 && day <= 27) return 'q1';
  if (day >= 28 && day <= 54) return 'q2';
  if (day >= 55 && day <= 81) return 'q3';
  if (day >= 82 && day <= 108) return 'q4';
  return null;
}

const QUARTER_NAMES = {
  q1: '1. KVARTAL',
  q2: '2. KVARTAL',
  q3: '3. KVARTAL',
  q4: '4. KVARTAL',
};

export function getCropCostForProperty(category) {
  if (category === 'husmandssted') return 10000;
  if (category === 'bondegaard') return 30000;
  if (category === 'herregaard') return 100000;
  return 10000;
}

// Høst-udbetaling pr. afgrødebrik afhængigt af boligtypen (ret beløbene her!)
export function getHarvestValueForProperty(category) {
  if (category === 'husmandssted') return 25000;
  if (category === 'bondegaard') return 75000;
  if (category === 'herregaard') return 250000;
  return 25000;
}

// Beregn den samlede høst-udbetaling for alle en spillers afgrødebrikker
export function calculatePlayerHarvestPayout(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  let totalPayout = 0;

  for (const prop of ownedProps) {
    const valuePerCrop = getHarvestValueForProperty(prop.category);
    for (let idx = 0; idx < prop.fields.length; idx++) {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      if (existing) {
        const count = typeof existing === 'string' ? 1 : existing.count || 1;
        totalPayout += count * valuePerCrop;
      }
    }
  }
  return totalPayout;
}


export function countPlayerCrops(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  let total = 0;

  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      if (existing) {
        total += typeof existing === 'string' ? 1 : existing.count || 1;
      }
    }
  }
  return total;
}

function clearPlayerCrops(G, playerId) {
  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  for (const prop of ownedProps) {
    for (let idx = 0; idx < prop.fields.length; idx++) {
      delete G.fieldCrops[`${prop.id}-${idx}`];
    }
  }
}

export function findTargetFieldForSow(G, playerId, cropId) {
  const player = G.players[playerId];
  if (!player || player.hasHarvestedThisYear) return null;

  const ownedProps = PROPERTIES.filter((p) => G.ownedProperties[p.id] === playerId);
  const remainingRolls = G.sowPointsAvailable || 1;

  for (const prop of ownedProps) {
    const cost = getCropCostForProperty(prop.category);
    if (player.money < cost * remainingRolls) continue;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const fieldKey = `${prop.id}-${idx}`;
      const existing = G.fieldCrops[fieldKey];
      const existingCropId = typeof existing === 'string' ? existing : existing?.cropId;
      if (existingCropId === cropId) {
        return { fieldKey, prop, idx, cost, isStacking: true };
      }
    }
  }

  for (const prop of ownedProps) {
    const cost = getCropCostForProperty(prop.category);
    if (player.money < cost * remainingRolls) continue;

    const propAlreadyHasCrop = prop.fields.some((_, idx) => {
      const existing = G.fieldCrops[`${prop.id}-${idx}`];
      const existingCropId = typeof existing === 'string' ? existing : existing?.cropId;
      return existingCropId === cropId;
    });
    if (propAlreadyHasCrop) continue;

    for (let idx = 0; idx < prop.fields.length; idx++) {
      const fieldKey = `${prop.id}-${idx}`;
      if (!G.fieldCrops[fieldKey]) {
        return { fieldKey, prop, idx, cost, isStacking: false };
      }
    }
  }

  return null;
}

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
        year: 1,
        finishedYear: false,
        hasHarvestedThisYear: false,
        markersLeft: 4,
        homesteadId: null,
        startingCrops: [],
      };
    }

    return {
      players,
      phase: 'setup',
      setupStep: 'homestead',
      turnStep: 'roll',
      pendingExtraRoll: false,
      sowPointsAvailable: 0,
      activeQuarterCard: null,
      ownedProperties: {},
      fieldCrops: {},
      lastDice: null,
      lastCropDice: null,
      extraRoll: false,
      firstFinisherId: null,
      allFinished: false,
      log: [`Opstart: ${players['0'].name} skal vælge et gratis husmandssted på kortet.`],
    };
  },

  turn: {
    onBegin: ({ G, ctx, events }) => {
      if (G.phase === 'setup') return;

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
      G.log.unshift(`🏡 ${player.name} valgte et husmandssted (+ 3 marker). Vælg nu 3 forskellige afgrøder!`);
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
        G.log.unshift(`🌾 ${player.name} lagde ${cropId} på mark #${fieldIndex + 1} (${left} tilbage).`);
      } else {
        const allPlayersReady = Object.values(G.players).every(
          (p) => p.homesteadId && p.startingCrops.length === 3
        );

        if (allPlayersReady) {
          G.phase = 'playing';
          G.setupStep = null;
          G.turnStep = 'roll';
          G.log.unshift(`🎲 Alle er klar! Spillet starter – ${G.players['0'].name} må slå med terningen!`);
          events.endTurn({ next: '0' });
        } else {
          G.setupStep = 'homestead';
          const nextId = String((Number(ctx.currentPlayer) + 1) % ctx.numPlayers);
          G.log.unshift(`✅ ${player.name} er klar! Nu skal ${G.players[nextId].name} vælge husmandssted.`);
          events.endTurn();
        }
      }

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

      const payout = calculatePlayerHarvestPayout(G, player.id);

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
          G.log.unshift(`🏆 ${player.name} slog ${dice}, kom først i mål på 4. KVARTAL og fik 100.000 kr.!`);
        } else {
          G.log.unshift(`🏁 ${player.name} slog ${dice} og kom i mål på 4. KVARTAL!`);
        }

        if (Object.values(G.players).every((p) => p.finishedYear)) {
          G.allFinished = true;
          G.log.unshift('🎉 Alle spillere er i mål på 4. KVARTAL! Klar til nyt år.');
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
        G.log.unshift(`🌱 ${player.name} landede på så-felt (dag ${nextPos})! Slå med grøn terning eller spring over.`);
      } else if (isRedDay) {
        const q = getQuarterForDay(nextPos);
        G.turnStep = 'card';
        G.activeQuarterCard = q;
        G.log.unshift(`🟥 ${player.name} landede på rødt felt (dag ${nextPos})! Træk et kort fra ${QUARTER_NAMES[q]}.`);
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
      const minFieldCost = ownedProps.length > 0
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

    drawQuarterCard: ({ G, ctx, events }, quarterId) => {
      if (G.phase !== 'playing' || G.turnStep !== 'card') return;
      if (quarterId !== G.activeQuarterCard) return;

      const player = G.players[ctx.currentPlayer];
      G.log.unshift(
        `🃏 ${player.name} trak et kort fra ${QUARTER_NAMES[quarterId]} (kort-effekter kommer i trin 3).`
      );
      completeFieldTurn(G, ctx, events);

      if (G.log.length > 7) G.log.pop();
    },

    startNextYear: ({ G, events }) => {
      if (!G.allFinished) return;

      Object.values(G.players).forEach((p) => {
        p.position = 0;
        p.finishedYear = false;
        p.hasHarvestedThisYear = false;
        p.year += 1;
      });

      const nextYear = G.players['0'].year;
      G.firstFinisherId = null;
      G.allFinished = false;
      G.lastDice = null;
      G.lastCropDice = null;
      G.extraRoll = false;
      G.pendingExtraRoll = false;
      G.turnStep = 'roll';
      G.log.unshift(`🌱 År ${nextYear} er startet! Alle rykker til START.`);
      events.endTurn({ next: '0' });
    },
  },
};
