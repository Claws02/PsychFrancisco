// Phase 8: adaptive score moods, night tone, radio ducking, footsteps on every surface, engine, ambience.
// Runs against the Web Audio stub, so it proves the code paths run without errors (not how they sound).
export default async function ({ window, document, runFrames, tap, vis, check }) {
  const dbg = window.__psychDebug;
  for (let i = 0; i < 4; i++) tap('Enter');
  const { audio, music, ambience, state } = dbg;
  check('audio unlocked and the score started', !!audio.ctx && music.mood !== undefined);
  check('exploring on foot plays the explore mix', dbg.musicMood() === 'explore');
  state.visionActive = true;
  check('Vision switches to the focus mix', dbg.musicMood() === 'focus');
  state.visionActive = false;
  state.driving = true;
  check('driving switches to the cruise mix', dbg.musicMood() === 'cruise');
  state.driving = false;
  let threw = null;
  try {
    for (const m of Object.keys(music._mix)) {
      music.setMood(m);
      for (let i = 0; i < 6; i++) music._tick();
    }
    music.setNight(1);
    music._tick();
    ['wood', 'sand', 'grass', 'concrete', 'tile'].forEach((s) => audio.playStep(s));
    audio.updateEngine(true, 0.1, 1);
    audio.updateEngine(true, 0.6, 0.5);
    audio.updateEngine(true, 0.95, 1);
    audio.stopEngine();
    audio.playSkid();
    ambience._gull();
    ambience._cricket();
    ambience.update(0.5, { pos: { z: -38 }, inside: null, night: 0, playing: true });
    ambience.update(0.5, { pos: { z: 10 }, inside: 'psych', night: 1, playing: true });
  } catch (e) {
    threw = e;
  }
  check('every mood, surface, engine gear and ambience call runs', !threw, threw && threw.message);
  // Radio ducks the score
  state.driving = true;
  tap('q');
  check('radio on sets the duck flag', audio.radioOn === true);
  tap('q');
  tap('q');
  tap('q');
  check('radio off clears it', audio.radioOn === false);
  state.driving = false;
  runFrames(10);
}
