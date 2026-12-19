// Procedural Web Audio API sound & coastal detective groove engine
// Zero external asset dependencies — works offline & on GitHub Pages

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.musicTimer = null;
    this.stepIndex = 0;
    this.engineOsc = null;
    this.engineGain = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.vol = { music: 0.6, sfx: 0.85 };
  }

  // Separate music / SFX buses so the settings sliders work independently.
  setVolumes(music, sfx, muted = !this.enabled) {
    this.vol.music = music;
    this.vol.sfx = sfx;
    this.enabled = !muted;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.setTargetAtTime(music * 1.6, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(sfx * 1.2, t, 0.05);
    this.master.gain.setTargetAtTime(muted ? 0 : 1, t, 0.05);
    if (muted) this.stopEngine();
  }

  suspend() {
    this.stopEngine();
    if (this.ctx && this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
  }

  resume() {
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.musicBus = this.ctx.createGain();
    this.sfxBus = this.ctx.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.setVolumes(this.vol.music, this.vol.sfx, !this.enabled);
    this.startMusic();
  }

  toggle() {
    this.setVolumes(this.vol.music, this.vol.sfx, this.enabled);
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.enabled;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.08, slideTo = null, bus = null) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(bus || this.sfxBus || this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep(surface = 'concrete') {
    if (!this.enabled || !this.ctx) return;
    const base = surface === 'wood' ? 145 : surface === 'sand' ? 95 : 195;
    this.playTone(base + Math.random() * 35, 0.055, 'triangle', 0.032, base * 0.65);
  }

  playClick() {
    this.playTone(540, 0.06, 'sine', 0.05, 680);
  }

  playDialogueBlip(speaker = 'SHAWN') {
    const pitchMap = {
      SHAWN: 420,
      GUS: 360,
      'CHIEF KAREN VICK': 470,
      'DET. CARLTON LASSITER': 270,
      'DET. JULIET O\'HARA': 520,
      'MARINA VANCE': 490,
      'CAPTAIN SAL': 240,
      'VICTOR STERLING': 310
    };
    const f = pitchMap[speaker] || 390;
    this.playTone(f + (Math.random() - 0.5) * 35, 0.045, 'triangle', 0.03);
  }

  playVisionToggle(active, isGus = false) {
    if (!this.enabled || !this.ctx) return;
    if (active) {
      // Classic Psych "flash-zoom" shimmer chime
      const notes = isGus ? [392, 523.25, 659.25] : [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, 0.24, 'sine', 0.065, n * 1.03), i * 48);
      });
    } else {
      this.playTone(520, 0.14, 'sine', 0.045, 290);
    }
  }

  playClueFound() {
    if (!this.enabled || !this.ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.08), i * 75);
    });
  }

  playPineapple() {
    if (!this.enabled || !this.ctx) return;
    // Playful tropical marimba-like arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.2, 'sine', 0.085), i * 65);
    });
  }

  playDeductionSolved() {
    if (!this.enabled || !this.ctx) return;
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.26, 'triangle', 0.09), i * 80);
    });
  }

  playError() {
    this.playTone(210, 0.16, 'sawtooth', 0.05, 155);
  }

  // Short musical stings for story beats (played on the music bus so the music slider controls them).
  playSting(kind = 'deduction') {
    if (!this.enabled || !this.ctx) return;
    const bus = this.musicBus;
    const chord = (notes, dur, type, vol, delay = 0) =>
      setTimeout(() => notes.forEach((n) => this.playTone(n, dur, type, vol, null, bus)), delay);
    if (kind === 'tension') {
      chord([110, 116.54], 1.4, 'sawtooth', 0.03);
      chord([220, 233.08], 1.1, 'triangle', 0.025, 450);
    } else if (kind === 'caught') {
      chord([523.25, 659.25, 783.99], 0.45, 'square', 0.03);
      chord([1046.5], 0.5, 'triangle', 0.045, 140);
    } else if (kind === 'reveal') {
      chord([146.83, 174.61, 220], 0.9, 'sawtooth', 0.035);
      chord([196, 246.94, 293.66], 0.9, 'sawtooth', 0.035, 650);
      chord([261.63, 329.63, 392, 523.25], 1.4, 'triangle', 0.05, 1300);
    } else {
      [392, 493.88, 587.33, 783.99].forEach((n, i) => setTimeout(() => this.playTone(n, 0.28, 'triangle', 0.05, null, bus), i * 85));
    }
  }

  // Instant-camera shutter: bright click, then a short motor whirr.
  playCamera() {
    if (!this.enabled || !this.ctx) return;
    this.playTone(2600, 0.03, 'square', 0.05, 1200);
    setTimeout(() => this.playTone(420, 0.18, 'sawtooth', 0.025, 260), 40);
  }

  // Short tyre squeal when a skid starts
  playSkid() {
    if (!this.enabled || !this.ctx) return;
    this.playTone(1450, 0.32, 'sawtooth', 0.012, 980, this.sfxBus);
    this.playTone(1180, 0.28, 'triangle', 0.01, 900, this.sfxBus);
  }

  playHorn() {
    if (!this.enabled || !this.ctx) return;
    // Cheerful compact hatchback dual-tone horn (Blueberry!)
    this.playTone(415, 0.24, 'sawtooth', 0.065);
    this.playTone(523, 0.24, 'sawtooth', 0.055);
  }

  playVictory() {
    if (!this.enabled || !this.ctx) return;
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    const delays = [0, 110, 220, 340, 480, 600];
    fanfare.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.34, 'triangle', 0.095), delays[i]);
    });
  }

  updateEngine(driving, speedRatio = 0) {
    if (!this.enabled || !this.ctx || !driving) {
      this.stopEngine();
      return;
    }
    if (!this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineOsc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.sfxBus || this.ctx.destination);
      this.engineGain.gain.value = 0.022;
      this.engineOsc.start();
    }
    const targetFreq = 62 + Math.min(1, Math.abs(speedRatio)) * 78;
    this.engineOsc.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.08);
  }

  stopEngine() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); } catch (_) {}
      this.engineOsc.disconnect();
      this.engineOsc = null;
      this.engineGain = null;
    }
  }

  startMusic() {
    if (this.musicTimer) return;
    // Breezy Santa Barbara detective bass + soft electric-piano chord pulse
    const bassLine = [130.81, 0, 164.81, 0, 196.0, 0, 164.81, 146.83, 110.0, 0, 130.81, 0, 146.83, 0, 196.0, 0];
    const chordTop = [329.63, 0, 0, 392.0, 0, 0, 329.63, 0, 293.66, 0, 0, 349.23, 0, 0, 392.0, 0];
    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running' || this.radioOn) return;
      const idx = this.stepIndex % bassLine.length;
      const b = bassLine[idx];
      const c = chordTop[idx];
      if (b) this.playTone(b, 0.22, 'triangle', 0.018, null, this.musicBus);
      if (c) this.playTone(c, 0.3, 'sine', 0.014, null, this.musicBus);
      this.stepIndex++;
    }, 320);
  }
}
