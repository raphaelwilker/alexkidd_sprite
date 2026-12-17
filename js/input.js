// Entrada: setas do teclado e toque/clique no canvas (coordenadas internas 256x192).
import { UI, W, H } from './render.js';

const inside = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;

export function setupInput(canvas, { onMove, onConfirm }) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'ArrowLeft') { e.preventDefault(); onMove(-1); }
    else if (e.code === 'ArrowRight') { e.preventDefault(); onMove(1); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); onConfirm(); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const y = ((e.clientY - r.top) / r.height) * H;
    if (inside(UI.left, x, y)) onMove(-1);
    else if (inside(UI.right, x, y)) onMove(1);
    else if (inside(UI.bubble, x, y)) onMove(1);
    else onConfirm();
  });
}
