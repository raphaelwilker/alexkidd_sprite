const test = require('node:test');
const assert = require('node:assert/strict');
const R = require('../js/rules.js');

test('seta direita: pedra → tesoura → papel → pedra', () => {
  assert.equal(R.nextPlay(R.ROCK), R.SCISSORS);
  assert.equal(R.nextPlay(R.SCISSORS), R.PAPER);
  assert.equal(R.nextPlay(R.PAPER), R.ROCK);
});

test('seta esquerda: pedra → papel → tesoura → pedra', () => {
  assert.equal(R.previousPlay(R.ROCK), R.PAPER);
  assert.equal(R.previousPlay(R.PAPER), R.SCISSORS);
  assert.equal(R.previousPlay(R.SCISSORS), R.ROCK);
});

test('as três vitórias do Alex', () => {
  assert.equal(R.alexWins(R.ROCK, R.SCISSORS), true);
  assert.equal(R.alexWins(R.SCISSORS, R.PAPER), true);
  assert.equal(R.alexWins(R.PAPER, R.ROCK), true);
});

test('as três derrotas do Alex', () => {
  assert.equal(R.alexWins(R.SCISSORS, R.ROCK), false);
  assert.equal(R.alexWins(R.PAPER, R.SCISSORS), false);
  assert.equal(R.alexWins(R.ROCK, R.PAPER), false);
});

test('empate conta como derrota', () => {
  for (const play of [R.ROCK, R.SCISSORS, R.PAPER]) assert.equal(R.alexWins(play, play), false);
});

test('duas vitórias decidem a série a favor do Alex', () => {
  let r = R.recordRound(R.newSeries(), R.ROCK, R.SCISSORS);
  assert.deepEqual([r.won, r.outcome, r.series], [true, 'continue', { wins: 1, losses: 0 }]);
  r = R.recordRound(r.series, R.ROCK, R.SCISSORS);
  assert.equal(r.outcome, 'alex-won');
});

test('duas derrotas (inclusive empate) decidem a série contra o Alex', () => {
  let r = R.recordRound(R.newSeries(), R.ROCK, R.ROCK);
  assert.equal(r.outcome, 'continue');
  r = R.recordRound(r.series, R.ROCK, R.PAPER);
  assert.equal(r.outcome, 'alex-lost');
});

test('vitória, derrota e vitória: o Alex ganha na terceira rodada', () => {
  let r = R.recordRound(R.newSeries(), R.ROCK, R.SCISSORS);
  r = R.recordRound(r.series, R.ROCK, R.PAPER);
  assert.equal(r.outcome, 'continue');
  r = R.recordRound(r.series, R.PAPER, R.ROCK);
  assert.equal(r.outcome, 'alex-won');
});

test('recordRound não altera a série recebida', () => {
  const series = R.newSeries();
  R.recordRound(series, R.ROCK, R.SCISSORS);
  assert.deepEqual(series, { wins: 0, losses: 0 });
});

test('o adversário troca em ciclo de 3', () => {
  assert.deepEqual([0, 1, 2].map(R.nextBoss), [1, 2, 0]);
});

test('randomPlay cobre as 3 jogadas e nunca sai do intervalo', () => {
  assert.equal(R.randomPlay(() => 0), R.ROCK);
  assert.equal(R.randomPlay(() => 0.5), R.SCISSORS);
  assert.equal(R.randomPlay(() => 0.999999), R.PAPER);
});

test('parseBossRow aceita 0 a 2 e corrige valores inválidos', () => {
  assert.equal(R.parseBossRow(''), 0);
  assert.equal(R.parseBossRow('?boss=1'), 1);
  assert.equal(R.parseBossRow('?boss=2'), 2);
  assert.equal(R.parseBossRow('?boss=9'), 2);
  assert.equal(R.parseBossRow('?boss=-3'), 0);
  assert.equal(R.parseBossRow('?boss=1.7'), 1);
  assert.equal(R.parseBossRow('?boss=abc'), 0);
});
