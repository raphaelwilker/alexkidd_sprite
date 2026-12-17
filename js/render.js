// Desenho do jogo. Toda a arte é feita em código com retângulos (256x192).
import { drawText, drawTextCentered } from './font.js';
import { ENCOUNTERS } from './rules.js';
import { ROUND_SECONDS, SHAKE_SECONDS } from './audio.js';

export const W = 256;
export const H = 192;
const GROUND = 152;

// Áreas clicáveis/tocáveis (coordenadas internas) usadas também pelo input.
export const UI = {
  left:  { x: 70,  y: 160, w: 28, h: 24 },
  right: { x: 158, y: 160, w: 28, h: 24 },
  bubble: { x: 20, y: 56, w: 40, h: 36 },
};

const HANDS = {
  rock: [
    '....####....', '..########..', '.##########.', '.##########.', '############', '############',
    '############', '.##########.', '.##########.', '..########..', '...######...', '............'],
  scissors: [
    '##........##', '###......###', '.###....###.', '..###..###..', '...######...', '...######...',
    '..########..', '..########..', '..########..', '...######...', '............', '............'],
  paper: [
    '.#.##.##.#..', '.#.##.##.#..', '.#.##.##.#..', '.##########.', '.##########.', '############',
    '############', '.##########.', '.##########.', '..########..', '...######...', '............'],
};

const SKIN = '#f5c08a';
const OUTLINE = '#2b1b0e';

function drawHand(ctx, move, x, y, scale = 1, flip = false, skin = SKIN, outline = OUTLINE) {
  const g = HANDS[move];
  ctx.save();
  ctx.translate(x, y);
  if (flip) { ctx.translate(12 * scale, 0); ctx.scale(-1, 1); }
  const on = (r, c) => g[r] && g[r][c] === '#';
  for (let r = -1; r <= 12; r++) for (let c = -1; c <= 12; c++) {
    if (on(r, c)) continue;
    if (on(r - 1, c) || on(r + 1, c) || on(r, c - 1) || on(r, c + 1)) {
      ctx.fillStyle = outline;
      ctx.fillRect(c * scale, r * scale, scale, scale);
    }
  }
  ctx.fillStyle = skin;
  g.forEach((row, r) => [...row].forEach((v, c) => { if (v === '#') ctx.fillRect(c * scale, r * scale, scale, scale); }));
  ctx.restore();
}

const PAL = {
  hero:  { skin: '#f5c08a', hair: '#7a3b1b', shirt: '#e4572e', legs: '#2e4a9a', shoes: '#1c2a5e', eye: '#1a1a1a' },
  stone: { skin: '#a8a8a8', hair: '#6a6a6a', shirt: '#8c8c8c', legs: '#707070', shoes: '#4c4c4c', eye: '#3a3a3a' },
  rock:     { skin: '#b9b4a8', hair: '#8a857a', shirt: '#6f6a5f', legs: '#4f4a40', shoes: '#2f2b25', eye: '#1a1a1a' },
  scissors: { skin: '#f3d9a4', hair: '#c8d0d8', shirt: '#2fa36b', legs: '#1f6e48', shoes: '#134430', eye: '#1a1a1a' },
  paper:    { skin: '#fff4e0', hair: '#ffffff', shirt: '#8e6fd6', legs: '#5a43a0', shoes: '#34285e', eye: '#1a1a1a' },
  boss:     { skin: '#e9a86a', hair: '#f2c230', shirt: '#b3262e', legs: '#4a1a1a', shoes: '#220c0c', eye: '#1a1a1a' },
};

// Personagem 16x28 com o pé em y+28. `kind` define o "chapéu".
function drawFighter(ctx, x, y, kind, pal, flip, handMove, armY) {
  ctx.save();
  if (flip) { ctx.translate(x * 2 + 16, 0); ctx.scale(-1, 1); }
  const R = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  R(pal.legs, 3, 22, 4, 6); R(pal.legs, 9, 22, 4, 6);
  R(pal.shoes, 2, 26, 5, 2); R(pal.shoes, 9, 26, 5, 2);
  R(pal.shirt, 2, 14, 12, 9);
  R(pal.skin, 3, 1, 10, 14); R(pal.skin, 2, 2, 12, 12);
  R(pal.eye, 5, 7, 2, 3); R(pal.eye, 9, 7, 2, 3);
  R(pal.eye, 6, 12, 4, 1);
  if (kind === 'hero') { R(pal.hair, 2, 0, 12, 4); R(pal.hair, 1, 2, 2, 5); }
  if (kind === 'rock') { R(pal.hair, 1, -2, 14, 5); R(pal.hair, 3, -4, 4, 3); R(pal.hair, 9, -3, 4, 2); }
  if (kind === 'scissors') { R(pal.hair, 4, -8, 2, 9); R(pal.hair, 10, -8, 2, 9); R('#7d8791', 5, -8, 1, 6); R(pal.hair, 3, 0, 10, 2); }
  if (kind === 'paper') { R(pal.hair, 2, -3, 12, 5); R('#dcdcdc', 11, -3, 3, 3); }
  if (kind === 'boss') {
    R(pal.hair, 2, -2, 12, 4);
    R(pal.hair, 2, -5, 2, 3); R(pal.hair, 7, -6, 2, 4); R(pal.hair, 12, -5, 2, 3);
  }
  // braço estendido para o adversário
  R(pal.shirt, 13, 15 + armY, 5, 3);
  ctx.restore();
  if (handMove) {
    const hx = flip ? x - 12 : x + 16;
    drawHand(ctx, handMove, hx, y + 11 + armY, 1, flip, pal.skin === '#a8a8a8' ? pal.skin : SKIN);
  }
}

function drawBackground(ctx, t) {
  ctx.fillStyle = '#2f56e8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3b66f0'; ctx.fillRect(0, 100, W, 52);
  // nuvens (formas simples, deslocamento lento)
  const cloud = (x, y) => {
    ctx.fillStyle = '#cfe0ff';
    ctx.fillRect(x + 4, y, 20, 8); ctx.fillRect(x, y + 4, 36, 8); ctx.fillRect(x + 8, y - 4, 14, 6);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 5, y + 1, 18, 6); ctx.fillRect(x + 1, y + 5, 34, 6); ctx.fillRect(x + 9, y - 3, 12, 5);
  };
  const drift = (t * 2) % (W + 60);
  cloud(((90 + drift) % (W + 60)) - 40, 96);
  cloud(((190 + drift) % (W + 60)) - 40, 30);
  // chão de pedra
  ctx.fillStyle = '#6c6c78'; ctx.fillRect(0, GROUND, W, H - GROUND);
  for (let r = 0; r < 5; r++) {
    const off = r % 2 ? 8 : 0;
    for (let c = -1; c < W / 16 + 1; c++) {
      const x = c * 16 + off, y = GROUND + r * 8;
      ctx.fillStyle = '#9a9aa6'; ctx.fillRect(x + 1, y + 1, 14, 6);
      ctx.fillStyle = '#b8b8c4'; ctx.fillRect(x + 1, y + 1, 14, 1);
    }
  }
}

function bubble(ctx, b, content, move) {
  ctx.fillStyle = '#e8f0ff'; ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillRect(b.x - 2, b.y + 2, b.w + 4, b.h - 4);
  ctx.fillStyle = '#fff'; ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
  ctx.fillStyle = '#e8f0ff'; ctx.fillRect(b.x + b.w / 2 - 3, b.y + b.h, 6, 3); ctx.fillRect(b.x + b.w / 2 - 1, b.y + b.h + 3, 3, 2);
  if (move) drawHand(ctx, move, b.x + (b.w - 24) / 2, b.y + (b.h - 24) / 2, 2);
  else drawTextCentered(ctx, content, b.x + b.w / 2, b.y + b.h / 2 - 2, '#3b66f0', null);
}

const FOE_BUBBLE = { x: 196, y: 56, w: 40, h: 36 };

function pips(ctx, n, x, dir) {
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = '#000'; ctx.fillRect(x + i * 10 * dir - 1, 21, 8, 8);
    ctx.fillStyle = i < n ? '#ffd23f' : '#33406b'; ctx.fillRect(x + i * 10 * dir, 22, 6, 6);
  }
}

// v = modelo de visão vindo do game.js
export function draw(ctx, v) {
  ctx.imageSmoothingEnabled = false;
  const enc = ENCOUNTERS[v.encounter];

  if (v.state === 'title') {
    drawBackground(ctx, v.time);
    drawTextCentered(ctx, 'ROCK', 128, 40, '#ffd23f', '#000');
    drawTextCentered(ctx, 'SCISSORS', 128, 52, '#ffd23f', '#000');
    drawTextCentered(ctx, 'PAPER', 128, 64, '#ffd23f', '#000');
    drawTextCentered(ctx, 'DUEL', 128, 80, '#fff', '#000');
    drawFighter(ctx, 60, GROUND - 28, 'hero', PAL.hero, false, 'rock', 0);
    drawFighter(ctx, 180, GROUND - 28, 'boss', PAL.boss, true, 'paper', 0);
    if (Math.floor(v.time * 2) % 2 === 0) drawTextCentered(ctx, 'TAP OR PRESS A KEY', 128, 116, '#fff', '#000');
    return;
  }

  if (v.state === 'gameover') {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    drawTextCentered(ctx, 'GAME OVER', 128, 84, '#e4572e', null);
    if (v.stateTime > 2.4 && Math.floor(v.time * 2) % 2 === 0) drawTextCentered(ctx, 'TAP OR PRESS A KEY', 128, 120, '#fff', null);
    return;
  }

  if (v.state === 'final') {
    drawBackground(ctx, v.time);
    drawTextCentered(ctx, 'YOU WIN', 128, 60, '#ffd23f', '#000');
    drawTextCentered(ctx, 'THE END', 128, 76, '#fff', '#000');
    drawFighter(ctx, 120, GROUND - 28, 'hero', PAL.hero, false, 'paper', 0);
    if (Math.floor(v.time * 2) % 2 === 0) drawTextCentered(ctx, 'TAP OR PRESS A KEY', 128, 116, '#fff', '#000');
    return;
  }

  drawBackground(ctx, v.time);
  const shaking = v.state === 'choosing' && v.elapsed >= ROUND_SECONDS - SHAKE_SECONDS;
  const revealing = v.state === 'reveal';
  const armY = shaking ? Math.round(Math.sin((v.elapsed - (ROUND_SECONDS - SHAKE_SECONDS)) * Math.PI * 4) * 4) : 0;
  const heroPal = v.state === 'stone' ? PAL.stone : PAL.hero;

  const heroHand = shaking ? 'rock' : revealing ? v.choice : null;
  const foeHand = shaking ? 'rock' : revealing ? v.oppMove : null;
  drawFighter(ctx, 52, GROUND - 28, 'hero', heroPal, false, heroHand, armY);
  drawFighter(ctx, 188, GROUND - 28, enc.kind, PAL[enc.kind], true, foeHand, armY);

  // balões: mostram a escolha (jogador) e "?" (adversário) enquanto escolhe
  if (v.state === 'choosing' && !shaking) {
    bubble(ctx, UI.bubble, '?', v.choice);
    bubble(ctx, FOE_BUBBLE, '?', null);
  }
  if (revealing) {
    bubble(ctx, UI.bubble, '?', v.choice);
    bubble(ctx, FOE_BUBBLE, '?', v.oppMove);
    drawTextCentered(ctx, v.result === 'win' ? 'WIN!' : 'LOSE', 128, 60, v.result === 'win' ? '#ffd23f' : '#ff6b6b', '#000');
  }
  if (v.state === 'victory') drawTextCentered(ctx, 'NEXT DUEL', 128, 60, '#ffd23f', '#000');

  // HUD
  drawText(ctx, 'DUEL ' + (v.encounter + 1) + '/7', 8, 8, '#fff', '#000');
  drawText(ctx, enc.name, W - 8 - enc.name.length * 6 + 1, 8, '#fff', '#000');
  pips(ctx, v.battle.player, 8, 1);
  pips(ctx, v.battle.opp, W - 22, -1);
  if (v.state === 'choosing') {
    ctx.fillStyle = '#000'; ctx.fillRect(60, 14, 136, 6);
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(61, 15, Math.round(134 * Math.min(1, v.elapsed / ROUND_SECONDS)), 4);
  }

  // controles na tela (também são o indicador da escolha atual)
  if (v.state === 'choosing') {
    for (const [k, label] of [['left', '<'], ['right', '>']]) {
      const b = UI[k];
      ctx.fillStyle = '#000'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = '#33406b'; ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      drawTextCentered(ctx, label, b.x + b.w / 2, b.y + b.h / 2 - 2, '#fff', null);
    }
    ctx.fillStyle = '#000'; ctx.fillRect(110, 160, 36, 24);
    ctx.fillStyle = '#e8f0ff'; ctx.fillRect(111, 161, 34, 22);
    if (v.choice) drawHand(ctx, v.choice, 122, 166, 1, false);
    else drawTextCentered(ctx, '?', 128, 169, '#3b66f0', null);
  }
}
