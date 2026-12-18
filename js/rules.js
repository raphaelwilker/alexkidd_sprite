// Regras do Janken, sem nada de tela ou áudio: funções puras que funcionam no navegador (JankenRules)
// e no Node (require), para poderem ser testadas.
(function (root) {
  const ROCK = 0, SCISSORS = 1, PAPER = 2;
  const PLAY_NAMES = ['rock', 'scissors', 'paper'];
  const PLAY_COUNT = PLAY_NAMES.length;
  const WINS_NEEDED = 2;          // melhor de 3: quem fizer 2 pontos primeiro vence
  const BOSS_COUNT = 3;

  // Seta direita / clique: pedra → tesoura → papel → pedra.
  const nextPlay = play => (play + 1) % PLAY_COUNT;
  // Seta esquerda: pedra → papel → tesoura → pedra.
  const previousPlay = play => (play + PLAY_COUNT - 1) % PLAY_COUNT;

  // Pedra vence tesoura, tesoura vence papel, papel vence pedra. Empate conta como derrota do Alex.
  const alexWins = (alexPlay, foePlay) => foePlay === nextPlay(alexPlay);

  const newSeries = () => ({ wins: 0, losses: 0 });

  // Registra uma rodada. Não altera a série recebida: devolve a nova e o resultado.
  // outcome: 'continue' (série em andamento), 'alex-won' ou 'alex-lost' (série decidida).
  function recordRound(series, alexPlay, foePlay) {
    const won = alexWins(alexPlay, foePlay);
    const next = { wins: series.wins + (won ? 1 : 0), losses: series.losses + (won ? 0 : 1) };
    let outcome = 'continue';
    if (next.wins === WINS_NEEDED) outcome = 'alex-won';
    else if (next.losses === WINS_NEEDED) outcome = 'alex-lost';
    return { won, series: next, outcome };
  }

  const nextBoss = bossRow => (bossRow + 1) % BOSS_COUNT;

  // Jogada aleatória do adversário. `random` pode ser trocado nos testes.
  const randomPlay = (random = Math.random) => Math.floor(random() * PLAY_COUNT);

  // Lê o chefe inicial de um texto como "?boss=1"; valores inválidos viram 0.
  function parseBossRow(search) {
    const value = Math.floor(Number(new URLSearchParams(search).get('boss')));
    return Math.min(BOSS_COUNT - 1, Math.max(0, value || 0));
  }

  const api = { ROCK, SCISSORS, PAPER, PLAY_NAMES, PLAY_COUNT, WINS_NEEDED, BOSS_COUNT,
    nextPlay, previousPlay, alexWins, newSeries, recordRound, nextBoss, randomPlay, parseBossRow };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JankenRules = api;
})(typeof window !== 'undefined' ? window : globalThis);
