import { validateEpisode } from './episode-data.mjs';
// Phase 4: corkboard connections (tap-tap and drop), bonus theory, interrogation lie catch, reveal + rank.
export default async function ({ window, document, runFrames, tap, vis, check }) {
  const dbg = window.__psychDebug;
  validateEpisode(dbg.EP, dbg.CAST, check);
  for (let i = 0; i < 4; i++) tap('Enter');
  ['railing', 'thread', 'footprint', 'receipt', 'keyfob', 'logbook'].forEach((id) => dbg.state.foundClues.add(id));
  dbg.notebook.learnEvent(1);
  tap('b');
  check('B opens the corkboard', vis('boardOverlay'));
  const cards = () => [...document.querySelectorAll('#corkboard .cork-card[data-id]')];
  check('cards for suspects, clues and timeline', cards().length === 3 + 6 + 1, cards().length);
  const tapCard = (id) => {
    const el = document.querySelector(`#corkboard .cork-card[data-id="${id}"]`);
    el.dispatchEvent(new window.MouseEvent('pointerdown', { clientX: 5, clientY: 5, bubbles: true }));
    el.dispatchEvent(new window.MouseEvent('pointerup', { clientX: 5, clientY: 5, bubbles: true }));
  };
  tapCard('clue:railing');
  tapCard('clue:receipt');
  check('wrong pair does not solve', dbg.state.solvedDeductions.size === 0);
  tapCard('clue:railing');
  tapCard('clue:footprint');
  check('tap-tap connects railing + footprint', dbg.state.solvedDeductions.has('method'));
  check('red string drawn', document.querySelectorAll('#corkboard .cork-string').length >= 1);
  tapCard('clue:logbook');
  tapCard('event:1');
  check('bonus theory: logbook + 2:12 event', dbg.state.bonusSolved.has('alibi_hole'));
  tap('b');
  // interrogate Victor at the cafe
  const victor = dbg.NPCS.find((n) => n.id === 'victor');
  dbg.getActiveActor().position.set(victor.mesh.position.x + 1.2, 0, victor.mesh.position.z + 1.2);
  runFrames(3);
  tap('e');
  check('talking to Victor opens the interrogation', vis('interrogation') && dbg.interrogation.isOpen);
  document.getElementById('ixPresent').click();
  check('Present Evidence opens the picker', vis('ixPicker') && document.querySelectorAll('#ixPickerGrid .ix-ev').length >= 6);
  dbg.interrogation.present('clue:railing', 'Scuffed railing');
  check('wrong card is a strike', dbg.interrogation.st.strikes === 1);
  dbg.interrogation.present('clue:logbook', 'Harbor dispatch note');
  check('right card catches the lie', dbg.state.liesCaught.has('v_call'));
  check('statement now shows the truth', document.getElementById('ixStatement').classList.contains('truth'));
  tap('Escape');
  check('Esc leaves the interrogation', !vis('interrogation'));
  // finish the core theories and run the reveal
  dbg.state.solvedDeductions.add('identity');
  dbg.state.solvedDeductions.add('motive');
  dbg.renderBoard();
  document.getElementById('btnStartReveal').click();
  check('reveal opens with a camera cut', vis('revealOverlay') && !!dbg.state.cinematic);
  for (let step = 0; step < 3; step++) {
    const btns = [...document.querySelectorAll('#revealChoices button')];
    for (const b of btns) {
      b.click();
      if (document.getElementById('revealFeedback').classList.contains('good')) break;
    }
    await new Promise((r) => setTimeout(r, 2300));
    runFrames(2);
  }
  await new Promise((r) => setTimeout(r, 1700));
  runFrames(2);
  check('victory screen with a rank', vis('victoryOverlay') && /^(S\+|S|A|B|C)$/.test(document.getElementById('vGrade').textContent), document.getElementById('vGrade').textContent);
  check('rank breakdown rows', document.querySelectorAll('#rankBreakdown .rank-row').length === 4);
  const perfect = dbg.computeRank({ clues: 6, cluesTotal: 6, micro: 6, microTotal: 6, events: 8, eventsTotal: 8, trails: 4, trailsTotal: 4, bonus: 3, bonusTotal: 3, lies: 6, liesTotal: 6, wrong: 0, mistakes: 0, pineapples: 5, pineTotal: 5 });
  const weak = dbg.computeRank({ clues: 6, cluesTotal: 6, micro: 0, microTotal: 6, events: 0, eventsTotal: 8, trails: 0, trailsTotal: 4, bonus: 0, bonusTotal: 3, lies: 0, liesTotal: 6, wrong: 3, mistakes: 3, pineapples: 0, pineTotal: 5 });
  check('perfect run is S+', perfect.rank === 'S+', perfect.score);
  check('bare-minimum run is C', weak.rank === 'C', weak.score);
}
