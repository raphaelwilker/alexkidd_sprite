// Regras puras do duelo: sem DOM, sem áudio, testáveis com `node --test`.

export const MOVES = ['rock', 'scissors', 'paper'];
const BEATS = { rock: 'scissors', scissors: 'paper', paper: 'rock' };

// Sete duelos. `script` = jogada do adversário nas rodadas 1 e 2.
export const ENCOUNTERS = [
  { name: 'PEBBLE',  kind: 'rock',     script: ['scissors', 'paper'] },
  { name: 'SNIP',    kind: 'scissors', script: ['paper', 'rock'] },
  { name: 'LEAFY',   kind: 'paper',    script: ['scissors', 'paper'] },
  { name: 'BOULDER', kind: 'rock',     script: ['rock', 'rock'] },
  { name: 'SNAPPER', kind: 'scissors', script: ['scissors', 'scissors'] },
  { name: 'FLUTTER', kind: 'paper',    script: ['scissors', 'paper'] },
  { name: 'BIG BOSS', kind: 'boss',    script: ['rock', 'rock'] },
];

// dir = +1 (direita) ou -1 (esquerda). Sem escolha ainda: começa em pedra.
export function cycleMove(current, dir) {
  if (current == null) return MOVES[0];
  return MOVES[(MOVES.indexOf(current) + dir + MOVES.length) % MOVES.length];
}

// Empate e "não escolheu" valem derrota.
export function roundResult(player, opp) {
  return player != null && BEATS[player] === opp ? 'win' : 'lose';
}

// Rodadas 1 e 2 seguem o roteiro; a 3ª repete a jogada da 1ª.
export function opponentMove(encounter, roundIndex) {
  return encounter.script[roundIndex < 2 ? roundIndex : 0];
}

export const newBattle = () => ({ player: 0, opp: 0 });

export function applyRound(b, result) {
  return result === 'win'
    ? { player: b.player + 1, opp: b.opp }
    : { player: b.player, opp: b.opp + 1 };
}

export const roundIndex = (b) => b.player + b.opp; // sem empates, vale como nº da rodada

export function battleOutcome(b) {
  if (b.player >= 2) return 'won';
  if (b.opp >= 2) return 'lost';
  return null;
}
