import { Server, Origins } from 'boardgame.io/server';
import { Landmandsspillet } from './src/gameLogic.js';

const server = Server({
  games: [Landmandsspillet],
  origins: [
    Origins.LOCALHOST,
    '*', // Tillader forbindelser fra andre computere og jeres online webadresse
  ],
});

const PORT = Number(process.env.PORT) || 8000;
server.run(PORT, () => {
  console.log(`Landmandsspillet server kører på port ${PORT}`);
});
