// The Blueberry's radio (phase 7): three procedural stations, all original music generated with Web Audio.
// Q (or the 📻 button / gamepad D-pad left) cycles OFF → 88.5 → 96.7 → 101.3 → OFF while driving.
// Notes are scheduled slightly ahead on the audio clock, so a suspended context (pause) simply stops time.

const STATIONS = [
  { id: 'surf', freq: '88.5', name: 'SURF ROCK', bpm: 150 },
  { id: 'synth', freq: '96.7', name: 'SUNSET SYNTH', bpm: 100 },
  { id: 'jazz', freq: '101.3', name: 'HARBOR JAZZ', bpm: 112 }
];

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

export function createRadio(audio) {
  const st = { station: -1, step: 0, next: 0, timer: null, out: null, noise: null };

  function ensureGraph() {
    const ctx = audio.ctx;
    if (!ctx || st.out) return !!ctx;
    // Car speaker: band-limited and a touch of saturation-free warmth
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3400;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 90;
    const g = ctx.createGain();
    g.gain.value = 0.0;
    g.connect(hp);
    hp.connect(lp);
    lp.connect(audio.musicBus);
    st.out = g;
    // one second of white noise for drums
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    st.noise = buf;
    return true;
  }

  function tone(t, freq, dur, type, vol, { attack = 0.005, slide = null, filter = null } = {}) {
    const ctx = audio.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = filter;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(st.out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function hit(t, kind, vol = 0.12) {
    const ctx = audio.ctx;
    if (kind === 'kick') return tone(t, 120, 0.18, 'sine', vol * 1.6, { slide: 42 });
    const src = ctx.createBufferSource();
    src.buffer = st.noise;
    const f = ctx.createBiquadFilter();
    f.type = kind === 'hat' ? 'highpass' : 'bandpass';
    f.frequency.value = kind === 'hat' ? 7000 : 1800;
    const g = ctx.createGain();
    const dur = kind === 'hat' ? 0.04 : kind === 'brush' ? 0.12 : 0.14;
    g.gain.setValueAtTime(vol * (kind === 'hat' ? 0.5 : 1), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(st.out);
    src.start(t, Math.random() * 0.5, dur + 0.02);
  }

  // One 16th-note step for each station. s = step counter (16 per bar), t = when.
  const PLAY = {
    surf(s, t, q) {
      const bar = Math.floor(s / 16) % 4;
      const roots = [40, 45, 47, 40]; // E A B E
      const r = roots[bar];
      const i = s % 16;
      if (i % 4 === 0) hit(t, 'kick', 0.1);
      if (i === 4 || i === 12) hit(t, 'snare', 0.08);
      if (i % 2 === 0) hit(t, 'hat', 0.05);
      if (i % 2 === 0) tone(t, hz(r - 12), q * 1.8, 'triangle', 0.09);
      // tremolo-picked twang lead on a minor pentatonic run
      const scale = [0, 3, 5, 7, 10, 12];
      const n = r + 12 + scale[(i * 5 + bar * 2) % scale.length];
      tone(t, hz(n), q * 0.9, 'square', 0.025, { filter: 2400 });
    },
    synth(s, t, q) {
      const bar = Math.floor(s / 16) % 4;
      const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am F C G
      const c = chords[bar];
      const i = s % 16;
      if (i === 0) c.forEach((m) => tone(t, hz(m), q * 15, 'sawtooth', 0.018, { attack: 0.25, filter: 1300 }));
      if (i % 4 === 0) hit(t, 'kick', 0.09);
      if (i === 4 || i === 12) hit(t, 'snare', 0.07);
      if (i % 2 === 0) tone(t, hz(c[(i / 2) % 3] + 12), q * 1.6, 'square', 0.02, { filter: 2000 });
      if (i % 4 === 0) tone(t, hz(c[0] - 24), q * 3.5, 'sawtooth', 0.05, { filter: 500 });
    },
    jazz(s, t, q) {
      const bar = Math.floor(s / 16) % 4;
      const roots = [50, 55, 48, 48]; // Dm7 G7 Cmaj7 Cmaj7
      const r = roots[bar];
      const i = s % 16;
      // swung eighths: delay the off-beat
      const sw = i % 4 === 2 ? q * 0.33 : 0;
      if (i % 4 === 0) {
        const walk = [0, 3, 7, 10][(i / 4) % 4];
        tone(t, hz(r - 12 + walk), q * 3.6, 'triangle', 0.1);
      }
      if (i === 0 || i === 6) [4, 7, 10, 14].forEach((iv) => tone(t + sw, hz(r + 12 + (iv === 4 && bar === 2 ? 4 : iv === 4 ? 3 : iv)), q * 5, 'sine', 0.014, { attack: 0.02 }));
      if (i % 4 === 0 || i % 4 === 2) hit(t + sw, 'brush', 0.035);
    }
  };

  function schedule() {
    const ctx = audio.ctx;
    if (!ctx || st.station < 0) return;
    const S = STATIONS[st.station];
    const q = 60 / S.bpm / 4; // a 16th note
    if (st.next < ctx.currentTime) st.next = ctx.currentTime + 0.05;
    while (st.next < ctx.currentTime + 0.25) {
      PLAY[S.id](st.step, st.next, q);
      st.step++;
      st.next += q;
    }
  }

  function setStation(i) {
    st.station = i;
    audio.radioOn = i >= 0;
    // Without an audio context yet (sound never unlocked) the dial still turns; music starts once it exists
    if (!ensureGraph()) return i >= 0 ? STATIONS[i] : null;
    const ctx = audio.ctx;
    st.out.gain.setTargetAtTime(i >= 0 ? 0.9 : 0, ctx.currentTime, 0.08);
    st.step = 0;
    st.next = ctx.currentTime + 0.12;
    if (i >= 0 && !st.timer) st.timer = setInterval(schedule, 90);
    if (i < 0 && st.timer) {
      clearInterval(st.timer);
      st.timer = null;
    }
    return i >= 0 ? STATIONS[i] : null;
  }

  return {
    stations: STATIONS,
    // Next station; returns the station now playing, or null for off
    cycle() {
      const n = st.station + 1 >= STATIONS.length ? -1 : st.station + 1;
      return setStation(n);
    },
    off() {
      if (st.station >= 0) setStation(-1);
    },
    get station() {
      return st.station >= 0 ? STATIONS[st.station] : null;
    }
  };
}
