import { Game } from './game/Game.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);

document.getElementById('restart-btn')?.addEventListener('click', () => {
  game.restart();
});

// Hide intro hint after the player starts moving or after a few seconds.
const hint = document.getElementById('hint');
let hintHidden = false;
const hideHint = () => {
  if (hintHidden || !hint) return;
  hintHidden = true;
  hint.classList.add('hidden');
};
window.setTimeout(hideHint, 6500);
window.addEventListener('pointerdown', hideHint, { once: true });
window.addEventListener('keydown', hideHint, { once: true });

game.start();
