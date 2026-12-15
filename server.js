import { createRequire } from 'module';
import { Landmandsspillet } from './src/gameLogic.js';

const require = createRequire(import.meta.url);
const { Server, Origins } = require('boardgame.io/dist/cjs/server.js');

const server = Server({
  games: [Landmandsspillet],
  origins: [
    Origins.LOCALHOST,
    '*',
  ],
});

const PORT = Number(process.env.PORT) || 8000;
server.run(PORT, () => {
  console.log(`Landmandsspillet server kører på port ${PORT}`);
});
