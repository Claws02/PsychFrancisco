// Phase 3: Shawn's Vision timeline + micro-clue Polaroid, Gus's Sniffer trail, Case Notebook.
export default async function ({ window, document, runFrames, tap, vis, check }) {
  const dbg = window.__psychDebug;
  for (let i = 0; i < 4; i++) tap('Enter');
  tap('v');
  check('V turns on Vision', dbg.state.visionActive);
  check('timeline scrubber shows', vis('timelineBar'));
  // stand near the cafe and tap the cold espresso micro-clue
  dbg.getActiveActor().position.set(-21.7, 0, -23.2);
  dbg.state.camYaw = 0;
  runFrames(80);
  const p = dbg.toScreen(-21.7, 0.6, -27.0);
  check('micro-clue projects on screen', p.onScreen, `${Math.round(p.x)},${Math.round(p.y)}`);
  const canvas = document.getElementById('scene');
  canvas.dispatchEvent(new window.MouseEvent('pointerdown', { clientX: p.x, clientY: p.y, bubbles: true }));
  canvas.dispatchEvent(new window.MouseEvent('pointerup', { clientX: p.x, clientY: p.y, bubbles: true }));
  runFrames(4);
  check('tap on micro-clue logs it', dbg.state.microFound.has('mc_cup'));
  check('Polaroid lands in the notebook', dbg.notebook.nb.photos.some((x) => x.id === 'mc_cup'));
  for (let i = 0; i < 3; i++) tap('Enter');
  // scrub to 2:16 (t = 6 min)
  const r = document.getElementById('timelineRange');
  r.value = '400';
  r.dispatchEvent(new window.Event('input'));
  runFrames(3);
  check('scrubbing to 2:16 records the event', dbg.notebook.nb.learnedEvents.has(3));
  check('clock label reads 2:16', document.getElementById('timelineClock').textContent.startsWith('2:16'), document.getElementById('timelineClock').textContent);
  tap('v');
  check('V again turns Vision off', !dbg.state.visionActive && !vis('timelineBar'));
  // Gus + Sniffer
  tap('Tab');
  tap('v');
  check('Sniffer on as Gus', dbg.state.snifferActive);
  dbg.getActiveActor().position.set(-21.5, 0, -28.6);
  runFrames(30);
  check('scent chip names the nearest trail', vis('scentChip') && /espresso/i.test(document.getElementById('scentChipText').textContent), document.getElementById('scentChipText').textContent);
  dbg.getActiveActor().position.set(-24.3, 0, -29.3);
  runFrames(10);
  check('reaching the end of the espresso trail logs it', dbg.notebook.nb.trails.has('trail_espresso'));
  tap('v');
  tap('r');
  check('R opens the Case Notebook', vis('visionOverlay'));
  check('notebook shows a Polaroid', document.querySelectorAll('#nbBody .polaroid').length >= 1);
  tap('r');
  const sv = JSON.parse(window.localStorage.getItem('psych_sb_save_v3'));
  check('notebook + micro-clues saved', sv.episodes.ep1.microFound.includes('mc_cup') && sv.episodes.ep1.notebook.trails.includes('trail_espresso'));
}
