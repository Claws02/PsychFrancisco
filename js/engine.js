// Engine shell: renderer, quality presets, resize, WebGL fallback, context loss, crash banner, pause hooks.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { QUALITY } from './settings.js';

export const DPR_CAP = 2;
let glUnavailable = false; // the WebGL screen is already explaining the stop; don't stack a crash banner on it

function show(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('hidden');
}

// Returns the renderer, or null when WebGL can't start (shows a friendly screen instead of a dead Start button).
export function createRenderer(canvas) {
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    console.warn('[engine] WebGL unavailable:', err && err.message);
  }
  if (!renderer) {
    glUnavailable = true;
    show('webglFallback');
    const btn = document.getElementById('webglReload');
    if (btn) btn.onclick = () => location.reload();
    return null;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(window.innerWidth, window.innerHeight);
  return renderer;
}

// Applies a quality preset to the renderer and the sun's shadow map. Later phases hook post-processing here.
export function applyQuality(renderer, sunLight, qualityKey) {
  const q = QUALITY[qualityKey] || QUALITY.medium;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatio, DPR_CAP));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = q.shadows;
  if (sunLight) {
    sunLight.castShadow = q.shadows;
    if (sunLight.shadow.mapSize.x !== q.shadowMap) {
      sunLight.shadow.mapSize.set(q.shadowMap, q.shadowMap);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
    }
  }
  renderer.shadowMap.needsUpdate = true;
  return q;
}

// Handles GPU context loss (common on iOS under memory pressure or after backgrounding).
export function watchContextLoss(canvas, { onLost, onRestored } = {}) {
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      show('contextLost');
      onLost && onLost();
    },
    false
  );
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      const el = document.getElementById('contextLost');
      if (el) el.classList.add('hidden');
      onRestored && onRestored();
    },
    false
  );
}

// Visible crash banner instead of a silent freeze. ?debug=1 shows the error text.
export function installCrashHandler() {
  const debug = /[?&]debug=1/.test(location.search);
  let shown = false;
  const report = (msg) => {
    if (shown || glUnavailable) return;
    shown = true;
    const el = document.getElementById('crashBanner');
    const txt = document.getElementById('crashText');
    if (txt) txt.textContent = debug && msg ? String(msg).slice(0, 300) : 'Something went wrong. Reloading usually fixes it, and your case progress is saved.';
    if (el) el.classList.remove('hidden');
  };
  window.addEventListener('error', (e) => {
    // Ignore resource load errors (fonts, favicons); only report script errors.
    if (e && e.error) report(e.error.stack || e.message);
  });
  window.addEventListener('unhandledrejection', (e) => report(e && e.reason && (e.reason.stack || e.reason)));
  const btn = document.getElementById('crashReload');
  if (btn) btn.onclick = () => location.reload();
}

// Pause when the page is hidden or being unloaded (iOS app switch, lock screen, tab change).
export function watchVisibility(onHide) {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onHide();
  });
  window.addEventListener('pagehide', onHide);
  window.addEventListener('blur', onHide);
}
