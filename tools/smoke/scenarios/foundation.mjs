// Phase 1 (foundation) behaviour checks.
export default async function ({ window, document, runFrames, tap, vis, check, setPad }) {
  check('game started (title hidden)', !vis('titleOverlay'));
  // close any intro dialogue
  for (let i = 0; i < 4; i++) tap('Enter');
  tap('p');
  check('P opens pause menu', vis('pauseOverlay'));
  tap('p');
  check('P again resumes', !vis('pauseOverlay'));
  tap('Escape');
  check('Esc pauses when nothing else is open', vis('pauseOverlay'));
  document.getElementById('btnPauseSettings').click(); runFrames(2);
  check('Settings opens from pause', vis('settingsOverlay') && !vis('pauseOverlay'));
  document.querySelector('#qualitySeg [data-q="low"]').click(); runFrames(2);
  const saved = JSON.parse(window.localStorage.getItem('psych_sb_settings_v1'));
  check('quality persists', saved && saved.quality === 'low', saved && saved.quality);
  const mv = document.getElementById('musicVol'); mv.value = '20'; mv.dispatchEvent(new window.Event('input'));
  check('music volume persists', JSON.parse(window.localStorage.getItem('psych_sb_settings_v1')).musicVolume === 0.2);
  tap('Escape');
  check('Esc closes settings back to pause', !vis('settingsOverlay') && vis('pauseOverlay'));
  document.getElementById('btnResume').click(); runFrames(3);
  check('Resume closes pause', !vis('pauseOverlay'));
  // visibility auto-pause
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new window.Event('visibilitychange')); runFrames(2);
  check('backgrounding auto-pauses', vis('pauseOverlay'));
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
  document.getElementById('btnResume').click(); runFrames(2);
  // board toggle
  tap('b'); check('B opens case board', vis('boardOverlay'));
  tap('b'); check('B closes case board', !vis('boardOverlay'));
  // gamepad: press Start (9) -> pause, then release
  const mk = (pressedIdx) => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === pressedIdx, value: i === pressedIdx ? 1 : 0 })) });
  setPad(mk(9)); runFrames(2); setPad(mk(-1)); runFrames(2);
  check('gamepad Start pauses', vis('pauseOverlay'));
  setPad(mk(9)); runFrames(2); setPad(mk(-1)); runFrames(2);
  check('gamepad Start resumes', !vis('pauseOverlay'));
  setPad(mk(5)); runFrames(2); setPad(mk(-1)); runFrames(2);
  check('gamepad RB opens board', vis('boardOverlay'));
  tap('Escape');
  // save written as v3
  const sv = JSON.parse(window.localStorage.getItem('psych_sb_save_v3') || 'null');
  check('v3 save exists after play', sv && sv.version === 3, sv && sv.version);
}
