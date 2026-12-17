import { createGame } from './game.js';
import { draw, W, H } from './render.js';
import { setupInput } from './input.js';

const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const k = s >= 2 ? Math.floor(s) : s; // inteiro quando der, para a pixel art ficar nítida
  canvas.style.width = W * k + 'px';
  canvas.style.height = H * k + 'px';
}
addEventListener('resize', fit);
fit();

const game = createGame();
window.__game = game; // para depuração no console
setupInput(canvas, { onMove: game.move, onConfirm: game.confirm });

function frame(ms) {
  game.update();
  draw(ctx, game.view(ms / 1000));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
