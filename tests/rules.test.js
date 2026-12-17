import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENCOUNTERS, cycleMove, roundResult, opponentMove, newBattle, applyRound, battleOutcome,
} from '../js/rules.js';

test('cycleMove percorre pedra, tesoura, papel nos dois sentidos', () => {
  assert.equal(cycleMove(null, 1), 'rock');
  assert.equal(cycleMove('rock', 1), 'scissors');
  assert.equal(cycleMove('scissors', 1), 'paper');
  assert.equal(cycleMove('paper', 1), 'rock');
  assert.equal(cycleMove('rock', -1), 'paper');
});

test('empate e nao escolher valem derrota', () => {
  assert.equal(roundResult('rock', 'scissors'), 'win');
  assert.equal(roundResult('scissors', 'paper'), 'win');
  assert.equal(roundResult('paper', 'rock'), 'win');
  assert.equal(roundResult('rock', 'rock'), 'lose');
  assert.equal(roundResult('rock', 'paper'), 'lose');
  assert.equal(roundResult(null, 'rock'), 'lose');
});

test('roteiro: rodadas 1 e 2 seguem a tabela, rodada 3 repete a 1', () => {
  assert.equal(ENCOUNTERS.length, 7);
  const e = ENCOUNTERS[1];
  assert.equal(opponentMove(e, 0), e.script[0]);
  assert.equal(opponentMove(e, 1), e.script[1]);
  assert.equal(opponentMove(e, 2), e.script[0]);
});

test('em cada encontro a jogada da coluna vencedora existe nas duas rodadas', () => {
  for (const e of ENCOUNTERS) {
    assert.equal(e.script.length, 2);
    for (const m of e.script) assert.ok(['rock', 'scissors', 'paper'].includes(m));
  }
});

test('melhor de 3: 2 vitorias primeiro ganha', () => {
  let b = newBattle();
  assert.equal(battleOutcome(b), null);
  b = applyRound(b, 'win');
  assert.equal(battleOutcome(b), null);
  b = applyRound(b, 'win');
  assert.equal(battleOutcome(b), 'won');
  let c = applyRound(applyRound(newBattle(), 'lose'), 'lose');
  assert.equal(battleOutcome(c), 'lost');
  let d = applyRound(applyRound(newBattle(), 'lose'), 'win');
  assert.equal(battleOutcome(d), null);
  assert.equal(d.player + d.opp, 2); // proxima rodada e a 3a
});
