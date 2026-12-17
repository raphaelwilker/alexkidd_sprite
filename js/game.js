// Máquina de estados: title → choosing → reveal → (choosing | victory | stone) → gameover → ...
import * as R from './rules.js';
import * as A from './audio.js';

export function createGame() {
  const g = {
    state: 'title', encounter: 0, battle: R.newBattle(),
    choice: null, oppMove: null, result: null, t0: 0, stateAt: 0,
  };

  const setState = (s) => { g.state = s; g.stateAt = A.now(); };

  function startRound() {
    g.oppMove = R.opponentMove(R.ENCOUNTERS[g.encounter], R.roundIndex(g.battle));
    g.choice = null;
    g.t0 = A.now() + 0.15;
    A.playMusic(g.t0);
    A.playShake(g.t0 + A.ROUND_SECONDS - A.SHAKE_SECONDS);
    setState('choosing');
  }

  function startEncounter() { g.battle = R.newBattle(); startRound(); }

  g.move = (dir) => {
    A.unlock();
    if (g.state !== 'choosing') return;
    g.choice = R.cycleMove(g.choice, dir);
    A.playBlip();
  };

  g.confirm = () => {
    A.unlock();
    const t = A.now() - g.stateAt;
    if (g.state === 'title') { g.encounter = 0; startEncounter(); }
    else if (g.state === 'gameover' && t > A.GAMEOVER_SECONDS) startEncounter();
    else if (g.state === 'final') { g.state = 'title'; }
  };

  g.update = () => {
    const now = A.now();
    const t = now - g.stateAt;
    switch (g.state) {
      case 'choosing':
        if (now - g.t0 >= A.ROUND_SECONDS) {
          g.result = R.roundResult(g.choice, g.oppMove);
          A.playReveal(g.result === 'win');
          setState('reveal');
        }
        break;
      case 'reveal':
        if (t >= 1.8) {
          g.battle = R.applyRound(g.battle, g.result);
          const out = R.battleOutcome(g.battle);
          if (out === null) startRound();
          else if (out === 'lost') { A.playLose(); setState('stone'); }
          else if (g.encounter === R.ENCOUNTERS.length - 1) { A.playWin(); setState('final'); }
          else { A.playWin(); setState('victory'); }
        }
        break;
      case 'victory':
        if (t >= 1.6) { g.encounter++; startEncounter(); }
        break;
      case 'stone':
        if (t >= A.LOSE_SECONDS) { A.playGameOver(); setState('gameover'); }
        break;
    }
  };

  g.view = (time) => ({
    state: g.state, encounter: g.encounter, battle: g.battle,
    choice: g.choice, oppMove: g.oppMove, result: g.result,
    elapsed: g.state === 'choosing' ? Math.max(0, A.now() - g.t0) : 0,
    stateTime: A.now() - g.stateAt, time,
  });

  return g;
}
