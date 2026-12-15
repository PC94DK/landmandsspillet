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
      };
    }

    return {
      players,
      lastDice: null,
      lastCropDice: null,
      extraRoll: false,
      firstFinisherId: null,
      allFinished: false,
      log: [`Spillet er startet! ${players['0'].name} begynder på START.`],
    };
  },

  turn: {
    onBegin: ({ G, ctx, events }) => {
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
    // Gør det muligt for online-spillere at opdatere deres navn, når de joiner
    setPlayerName: ({ G }, playerId, newName) => {
      const player = G.players[playerId];
      const cfg = PLAYER_CONFIG[Number(playerId)];
      if (player && newName?.trim()) {
        player.shortName = newName.trim();
        player.name = `${newName.trim()} (${cfg.colorName})`;
      }
    },

    rollAndMove: ({ G, ctx, random, events }) => {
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
      const player = G.players[ctx.currentPlayer];
      const faces = '1,1,2,2,3,3'.split(',').map(Number);
      const cropRoll = faces[random.Die(6) - 1];

      G.lastCropDice = cropRoll;
      G.log.unshift(`🌱 ${player.name} slog ${cropRoll} med afgrødeterningen!`);
      if (G.log.length > 7) G.log.pop();
    },
  },
};
