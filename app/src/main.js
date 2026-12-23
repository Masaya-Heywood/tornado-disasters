import { Game } from './game/Game.js';
import { UI } from './game/UI.js';
import { loadSky } from './game/Render.js';

const canvas = document.getElementById('game');
const message = document.getElementById('load-label');
canvas.addEventListener('webglcontextlost', () => {
  document.getElementById('loading').hidden = false;
  message.textContent = 'Graphics interrupted. Reload to enter the valley again.';
});
canvas.addEventListener('webglcontextrestored', () => {
  document.getElementById('loading').hidden = true;
});

async function start() {
  const ui = new UI();
  const frame = await loadSky();
  const game = new Game(canvas, frame, ui);
  game.start();
  ui.bind(game);
}

start().catch(error => {
  console.error(error);
  message.textContent = /WebGL/i.test(error.message)
    ? 'Heralds needs WebGL 2. Enable hardware acceleration or try a different browser.'
    : 'The valley could not load. Check your connection and refresh.';
});
