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

// Painel de validação (validate.html): recebe atalhos e devolve o estado.
addEventListener('message', (e) => {
  if (e.source === parent && e.data && e.data.type === 'debug') game.debug(e.data.cmd, e.data.arg);
});
let lastPost = 0;

function frame(ms) {
  game.update();
  draw(ctx, game.view(ms / 1000));
  if (parent !== window && ms - lastPost > 150) {
    lastPost = ms;
    const v = game.view(0);
    parent.postMessage({ type: 'state', state: v.state, encounter: v.encounter, score: v.battle,
      choice: v.choice, oppMove: v.oppMove, elapsed: v.elapsed, result: v.result }, '*');
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
