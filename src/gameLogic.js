import { PROPERTIES } from './boardData';

export const PLAYER_CONFIG = [
  { id: '0', defaultName: 'Spiller 1', colorName: 'Rød', color: '#e84118' },
  { id: '1', defaultName: 'Spiller 2', colorName: 'Blå', color: '#0097e6' },
  { id: '2', defaultName: 'Spiller 3', colorName: 'Gul', color: '#fbc531' },
  { id: '3', defaultName: 'Spiller 4', colorName: 'Grøn', color: '#44bd32' },
];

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
        markersLeft: 4,
        homesteadId: null, // Det valgte husmandssted
        startingCrops: [], // De 3 forskellige startafgrøder
      };
    }

    return {
      players,
      phase: 'setup', // 'setup' -> 'playing'
      setupStep: 'homestead', // 'homestead' (vælg gård) eller 'crops' (vælg 3 afgrøder)
      ownedProperties: {}, // { hm1: '0', ... }
      fieldCrops: {}, // { 'hm1-0': 'hvede', 'hm1-1': 'byg', ... }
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

    // TRIN 1 I OPSTART: Vælg et ledigt Husmandssted gratis (+ 3 marker)
    chooseStartingHomestead: ({ G, ctx }, propId) => {
      if (G.phase !== 'setup' || G.setupStep !== 'homestead') return;

      const prop = PROPERTIES.find((p) => p.id === propId);
      if (!prop || prop.category !== 'husmandssted') return;
      if (G.ownedProperties[propId]) return; // Allerede taget af en anden spiller

      const player = G.players[ctx.currentPlayer];
      G.ownedProperties[propId] = player.id;
      player.homesteadId = propId;
      player.markersLeft -= 1; // Bruger 1 markeringsbrik på sin bopæl

      G.setupStep = 'crops';
      G.log.unshift(`🏡 ${player.name} valgte et husmandssted (+ 3 marker). Vælg nu 3 forskellige afgrøder!`);
      if (G.log.length > 7) G.log.pop();
    },

    // TRIN 2 I OPSTART: Vælg 3 forskellige afgrøder til de 3 marker
    chooseStartingCrop: ({ G, ctx, events }, cropId) => {
      if (G.phase !== 'setup' || G.setupStep !== 'crops') return;

      const player = G.players[ctx.currentPlayer];
      if (!player.homesteadId) return;
      if (player.startingCrops.includes(cropId)) return; // Skal være 3 forskellige

      const fieldIndex = player.startingCrops.length; // 0, 1 eller 2
      const fieldKey = `${player.homesteadId}-${fieldIndex}`;

      player.startingCrops.push(cropId);
      G.fieldCrops[fieldKey] = cropId;

      if (player.startingCrops.length < 3) {
        const left = 3 - player.startingCrops.length;
        G.log.unshift(`🌾 ${player.name} lagde ${cropId} på mark #${fieldIndex + 1} (${left} tilbage).`);
      } else {
        // Spilleren er færdig med sin opstart!
        const allPlayersReady = Object.values(G.players).every(
          (p) => p.homesteadId && p.startingCrops.length === 3
        );

        if (allPlayersReady) {
          G.phase = 'playing';
          G.setupStep = null;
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

    rollAndMove: ({ G, ctx, random, events }) => {
      if (G.phase !== 'playing') return;

      const player = G.players[ctx.currentPlayer];
      if (player.finishedYear || G.allFinished) return;

      const dice = random.D6();
      G.lastDice = dice;
      const nextPos = player.position + dice;

      if (nextPos > 108) {
        player.position = 109;
        player.finishedYear = true;
        G.extraRoll = false;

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
      } else {
        player.position = nextPos;

        if (dice === 6) {
          G.extraRoll = true;
          G.log.unshift(`${player.name} slog 6 (EKSTRA SLAG!) og rykkede til dag ${nextPos}`);
        } else {
          G.extraRoll = false;
          G.log.unshift(`${player.name} slog ${dice} og rykkede til dag ${nextPos}`);
          events.endTurn();
        }
      }

      if (G.log.length > 7) G.log.pop();
    },

    startNextYear: ({ G, events }) => {
      if (!G.allFinished) return;

      Object.values(G.players).forEach((p) => {
        p.position = 0;
        p.finishedYear = false;
        p.year += 1;
      });

      const nextYear = G.players['0'].year;
      G.firstFinisherId = null;
      G.allFinished = false;
      G.lastDice = null;
      G.lastCropDice = null;
      G.extraRoll = false;
      G.log.unshift(`🌱 År ${nextYear} er startet! Alle rykker til START.`);
      events.endTurn({ next: '0' });
    },

    rollCropDice: ({ G, ctx, random }) => {
      if (G.phase !== 'playing') return;

      const player = G.players[ctx.currentPlayer];
      const faces = '1,1,2,2,3,3'.split(',').map(Number);
      const cropRoll = faces[random.Die(6) - 1];

      G.lastCropDice = cropRoll;
      G.log.unshift(`🌱 ${player.name} slog ${cropRoll} med afgrødeterningen!`);
      if (G.log.length > 7) G.log.pop();
    },
  },
};
