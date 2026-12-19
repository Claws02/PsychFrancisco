// Adaptive score (phase 8): one original tune split into stems that fade in and out with what you're doing.
// Moods: title, explore, cruise (driving), focus (Vision, Sniffer, board, notebook), interrogation, reveal.
// Night softens the drums and darkens the tone. The radio and the score never play at once.
// Everything is generated with Web Audio and scheduled ahead on the audio clock (pause stops it cleanly).

const BPM = 104;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Stem levels per mood (0..1)
const MIX = {
  title: { bass: 0.5, keys: 0.9, drums: 0, pad: 0.8, lead: 0, tension: 0, bells: 0.5 },
  explore: { bass: 0.9, keys: 0.8, drums: 0.55, pad: 0.25, lead: 0.35, tension: 0, bells: 0.2 },
  cruise: { bass: 1, keys: 0.6, drums: 1, pad: 0.1, lead: 0.85, tension: 0, bells: 0 },
  focus: { bass: 0.25, keys: 0, drums: 0, pad: 0.9, lead: 0, tension: 0.15, bells: 0.9 },
  interrogation: { bass: 0.7, keys: 0, drums: 0.25, pad: 0.35, lead: 0, tension: 1, bells: 0 },
  reveal: { bass: 0.8, keys: 0.4, drums: 0.45, pad: 1, lead: 0.6, tension: 0.55, bells: 0.4 }
};

// Four-bar progression: Cmaj7 · Am7 · Fmaj7 · G7 (breezy coastal)
const CHORDS = [
  [48, 52, 55, 59],
  [45, 48, 52, 55],
  [41, 45, 48, 52],
  [43, 47, 50, 53]
];
const MELODY = [76, 0, 74, 72, 0, 69, 72, 0, 74, 0, 76, 79, 0, 76, 74, 0];

export function createMusic(audio) {
  const st = { mood: 'title', night: 0, step: 0, next: 0, timer: null, stems: null, out: null, tone: null, noise: null };

  function build() {
    const ctx = audio.ctx;
    if (!ctx || st.out) return !!st.out;
    st.out = ctx.createGain();
    st.tone = ctx.createBiquadFilter();
    st.tone.type = 'lowpass';
    st.tone.frequency.value = 9000;
    st.out.connect(st.tone);
    st.tone.connect(audio.musicBus);
    st.stems = {};
    Object.keys(MIX.title).forEach((k) => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(st.out);
      st.stems[k] = g;
    });
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    st.noise = buf;
    apply(0.01);
    return true;
  }

  function note(stem, t, m, dur, type, vol, attack = 0.01, filter = null) {
    const ctx = audio.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz(m), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filter;
      o.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(st.stems[stem]);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  function drum(t, kind, vol) {
    const ctx = audio.ctx;
    if (kind === 'kick') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.setValueAtTime(110, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.16);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g);
      g.connect(st.stems.drums);
      o.start(t);
      o.stop(t + 0.22);
      return;
    }
    const s = ctx.createBufferSource();
    s.buffer = st.noise;
    const f = ctx.createBiquadFilter();
    f.type = kind === 'hat' ? 'highpass' : 'bandpass';
    f.frequency.value = kind === 'hat' ? 8000 : 1600;
    const g = ctx.createGain();
    const dur = kind === 'hat' ? 0.035 : 0.12;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(st.stems.drums);
    s.start(t, Math.random() * 0.5, dur + 0.02);
  }

  // One 16th-note step for every stem (each stem's gain decides whether you hear it)
  function play(s, t, q) {
    const bar = Math.floor(s / 16) % 4;
    const i = s % 16;
    const ch = CHORDS[bar];
    const night = st.night;
    // bass: root on 1, fifth on the "and" of 2, walk-up at the end of the bar
    if (i === 0) note('bass', t, ch[0] - 12, q * 5, 'triangle', 0.16);
    if (i === 6) note('bass', t, ch[2] - 12, q * 3, 'triangle', 0.12);
    if (i === 12) note('bass', t, ch[1] - 12, q * 2, 'triangle', 0.1);
    if (i === 14) note('bass', t, ch[0] - 10, q * 2, 'triangle', 0.1);
    // keys: soft offbeat stabs
    if (i === 2 || i === 10) ch.forEach((m) => note('keys', t, m + 12, q * 1.6, 'sine', 0.03));
    // pad: whole-bar chord with a slow attack
    if (i === 0) ch.forEach((m) => note('pad', t, m, q * 16, 'sawtooth', 0.012, 0.6, 900 - night * 300));
    // lead: a whistled melody, two bars on, two bars off
    if (bar < 2 && MELODY[i]) note('lead', t, MELODY[i] - (bar === 1 ? 2 : 0), q * 1.8, 'square', 0.018, 0.01, 2600);
    // bells: sparse high notes for focus
    if (i % 8 === 4) note('bells', t, ch[(i / 4 + bar) % 4] + 24, q * 6, 'sine', 0.03, 0.004);
    // tension: a low pulse and a rubbing minor second
    if (i % 4 === 0) note('tension', t, 36, q * 2, 'sawtooth', 0.04, 0.01, 300);
    if (i === 8) {
      note('tension', t, 63, q * 8, 'triangle', 0.016, 0.3);
      note('tension', t, 64, q * 8, 'triangle', 0.014, 0.3);
    }
    // drums: lighter at night
    const dv = 1 - night * 0.45;
    if (i === 0 || i === 8 || (i === 11 && bar % 2)) drum(t, 'kick', 0.22 * dv);
    if (i === 4 || i === 12) drum(t, 'snare', 0.09 * dv);
    if (i % 2 === 0) drum(t, 'hat', 0.03 * dv);
  }

  function tick() {
    const ctx = audio.ctx;
    if (!ctx) return;
    const q = 60 / BPM / 4;
    if (st.next < ctx.currentTime) st.next = ctx.currentTime + 0.05;
    while (st.next < ctx.currentTime + 0.3) {
      play(st.step++, st.next, q);
      st.next += q;
    }
  }

  function apply(fade = 1.4) {
    if (!st.stems) return;
    const ctx = audio.ctx;
    const mix = MIX[st.mood] || MIX.explore;
    const quiet = audio.radioOn ? 0 : 1;
    for (const [k, g] of Object.entries(st.stems)) g.gain.setTargetAtTime((mix[k] || 0) * quiet, ctx.currentTime, fade / 3);
    st.tone.frequency.setTargetAtTime(9000 - st.night * 5500, ctx.currentTime, 0.8);
  }

  return {
    start() {
      if (!build()) return;
      if (!st.timer) st.timer = setInterval(tick, 100);
    },
    setMood(m) {
      const radio = !!audio.radioOn;
      if (m === st.mood && radio === st.radio) return;
      st.mood = m;
      st.radio = radio;
      apply();
    },
    setNight(n) {
      if (Math.abs(n - st.night) < 0.05) return;
      st.night = n;
      apply();
    },
    get mood() {
      return st.mood;
    },
    // test hook: schedule the next stretch of notes now
    _tick: tick,
    _mix: MIX
  };
}
