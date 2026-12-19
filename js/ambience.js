// Ambience (phase 8): surf that swells as you near the water, gulls by day near the beach and pier,
// crickets inland at night, and a quiet room tone indoors. Generated live; sits on the SFX bus.

export function createAmbience(audio) {
  const st = { surf: null, surfGain: null, room: null, roomGain: null, gullT: 2, cricketT: 1, built: false };

  function build() {
    const ctx = audio.ctx;
    if (!ctx || st.built) return st.built;
    // Surf: two seconds of brown-ish noise, looped, low-passed, with a slow swell
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const swell = ctx.createGain();
    swell.gain.value = 0.6;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11; // a wave every ~9 s
    const lfoAmt = ctx.createGain();
    lfoAmt.gain.value = 0.4;
    lfo.connect(lfoAmt);
    lfoAmt.connect(swell.gain);
    st.surfGain = ctx.createGain();
    st.surfGain.gain.value = 0;
    src.connect(lp);
    lp.connect(swell);
    swell.connect(st.surfGain);
    st.surfGain.connect(audio.sfxBus);
    src.start();
    lfo.start();
    // Room tone: a very low hum through a band-pass
    const hum = ctx.createOscillator();
    hum.type = 'sawtooth';
    hum.frequency.value = 60;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 180;
    st.roomGain = ctx.createGain();
    st.roomGain.gain.value = 0;
    hum.connect(bp);
    bp.connect(st.roomGain);
    st.roomGain.connect(audio.sfxBus);
    hum.start();
    st.built = true;
    return true;
  }

  function gull() {
    const ctx = audio.ctx;
    const t = ctx.currentTime;
    for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = t + k * 0.22;
      o.type = 'triangle';
      o.frequency.setValueAtTime(1500 + Math.random() * 300, t0);
      o.frequency.exponentialRampToValueAtTime(900, t0 + 0.18);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.018, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
      o.connect(g);
      g.connect(audio.sfxBus);
      o.start(t0);
      o.stop(t0 + 0.22);
    }
  }

  function cricket() {
    const ctx = audio.ctx;
    const t = ctx.currentTime;
    for (let k = 0; k < 3; k++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = t + k * 0.07;
      o.frequency.value = 4200;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.006, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
      o.connect(g);
      g.connect(audio.sfxBus);
      o.start(t0);
      o.stop(t0 + 0.05);
    }
  }

  // ctx: { pos, inside, night, playing }
  function update(dt, ctx) {
    if (!audio.ctx || !audio.enabled || !build()) return;
    const t = audio.ctx.currentTime;
    const sea = ctx.inside ? 0 : Math.max(0, 1 - Math.max(0, ctx.pos.z + 38) / 70); // full at the shore, fading inland
    st.surfGain.gain.setTargetAtTime(ctx.playing ? 0.05 + sea * 0.22 : 0.06, t, 0.6);
    st.roomGain.gain.setTargetAtTime(ctx.inside ? 0.012 : 0, t, 0.4);
    if (!ctx.playing || ctx.inside) return;
    st.gullT -= dt;
    if (st.gullT <= 0) {
      st.gullT = 5 + Math.random() * 9;
      if (ctx.night < 0.5 && sea > 0.45) gull();
    }
    st.cricketT -= dt;
    if (st.cricketT <= 0) {
      st.cricketT = 0.6 + Math.random() * 1.4;
      if (ctx.night > 0.6 && sea < 0.6) cricket();
    }
  }

  return { update, _gull: gull, _cricket: cricket };
}
