// Player settings: graphics quality, audio levels, comfort options.
// Stored separately from case saves so "New Game" never wipes them.

const KEY = 'psych_sb_settings_v1';

// Quality presets. Later phases read the same preset (post-processing, draw distance, instancing density).
export const QUALITY = {
  high: { label: 'High', pixelRatio: 2, shadows: true, shadowMap: 2048, postFx: true, bloom: true, drawDistance: 300, density: 1 },
  medium: { label: 'Medium', pixelRatio: 1.5, shadows: true, shadowMap: 1024, postFx: true, bloom: false, drawDistance: 240, density: 0.75 },
  low: { label: 'Low', pixelRatio: 1, shadows: false, shadowMap: 512, postFx: false, bloom: false, drawDistance: 180, density: 0.5 }
};

export function isTouchDevice() {
  return typeof window !== 'undefined' && ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0);
}

function prefersReducedMotion() {
  try {
    return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
}

// Phones start on Medium; desktops on High. The player can change it any time.
export function defaultQuality() {
  return isTouchDevice() ? 'medium' : 'high';
}

export const DEFAULT_SETTINGS = {
  version: 1,
  quality: null, // null = auto (decided at load)
  musicVolume: 0.6,
  sfxVolume: 0.85,
  muted: false,
  reduceMotion: null, // null = follow the OS setting
  haptics: true,
  cameraSensitivity: 1,
  invertY: false
};

const clamp01 = (v, d) => (typeof v === 'number' && isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

export function loadSettings() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch (_) {
    raw = null;
  }
  const s = { ...DEFAULT_SETTINGS, ...(raw && typeof raw === 'object' ? raw : {}) };
  if (!QUALITY[s.quality]) s.quality = defaultQuality();
  s.musicVolume = clamp01(s.musicVolume, DEFAULT_SETTINGS.musicVolume);
  s.sfxVolume = clamp01(s.sfxVolume, DEFAULT_SETTINGS.sfxVolume);
  if (typeof s.reduceMotion !== 'boolean') s.reduceMotion = prefersReducedMotion();
  s.haptics = s.haptics !== false;
  s.muted = !!s.muted;
  s.invertY = !!s.invertY;
  s.cameraSensitivity = typeof s.cameraSensitivity === 'number' ? Math.min(2, Math.max(0.4, s.cameraSensitivity)) : 1;
  return s;
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (_) {}
}

export function haptic(settings, ms = 12) {
  if (!settings.haptics) return;
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (_) {}
}
