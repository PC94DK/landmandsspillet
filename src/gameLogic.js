export const PLAYER_CONFIG = [
  { id: '0', name: 'Spiller 1 (Rød)', color: '#e84118' },
  { id: '1', name: 'Spiller 2 (Blå)', color: '#0097e6' },
  { id: '2', name: 'Spiller 3 (Gul)', color: '#fbc531' },
  { id: '3', name: 'Spiller 4 (Grøn)', color: '#44bd32' },
];

export const Landmandsspillet = {
  name: 'landmandsspillet',

  setup: ({ ctx }) => {
    const players = {};
    for (let i = 0; i < ctx.numPlayers; i++) {
      const id = String(i);
      
                players[id] = {
        id,
        name: PLAYER_CONFIG[i].name,
        color: PLAYER_CONFIG[i].color,
        position: 0, // 0 = START, 1..108 = kalender, 109 = 4. KVARTAL (mål)
        money: 200000,
        insurance: 200000, // Gratis startforsikring på 200.000 kr.
        year: 1,
        finishedYear: false,
        markersLeft: 4, // 4 markeringsbrikker til skove og bopæl
      };


    }

    return {
      players,
      lastDice: null,
      lastCropDice: null,
      extraRoll: false,
      firstFinisherId: null,
      allFinished: false,
      log: ['Spillet er klar! Spiller 1 starter på START.'],
    };
  },

  turn: {
    // Spring automatisk spillere over, som allerede står i mål på 4. KVARTAL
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
    rollAndMove: ({ G, ctx, random, events }) => {
      const player = G.players[ctx.currentPlayer];
      if (player.finishedYear || G.allFinished) return;

      const dice = random.D6();
      G.lastDice = dice;
      const nextPos = player.position + dice;

      // Tjek om spilleren kommer over felt 108 -> ender på 4. KVARTAL!
      if (nextPos > 108) {
        player.position = 109; // 109 = 4. KVARTAL-hjørnet
        player.finishedYear = true;
        G.extraRoll = false;

        if (!G.firstFinisherId) {
          G.firstFinisherId = player.id;
          player.money += 100000;
          G.log.unshift(`🏆 ${player.name} slog ${dice}, kom først i mål på 4. KVARTAL og fik 100.000 kr.!`);
        } else {
          G.log.unshift(`🏁 ${player.name} slog ${dice} og kom i mål på 4. KVARTAL!`);
        }

        // Tjek om alle spillere nu er i mål
        if (Object.values(G.players).every((p) => p.finishedYear)) {
          G.allFinished = true;
          G.log.unshift('🎉 Alle spillere er i mål på 4. KVARTAL! Klar til nyt år.');
        } else {
          events.endTurn();
        }
      } else {
        // Normalt ryk på kalenderbanen (1..108)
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

        // Når alle er i mål på 4. KVARTAL, startes næste år fra START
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

    // Slå med den grønne afgrødeterning (1-3)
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
