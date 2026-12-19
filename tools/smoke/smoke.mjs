// Headless smoke test for a no-build Three.js game.
// Usage: node smoke.mjs <repoDir> [frames]
// Copies the repo, swaps the three.js CDN import for a local shim (stubbed WebGL),
// loads index.html in jsdom, runs main.js, presses Start, steps frames, reports errors.
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(process.argv[2]);
const frames = +(process.argv[3] || 120);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-'));
fs.cpSync(repo, work, { recursive: true, filter: (s) => !s.includes('/.git') });

const shimPath = path.join(here, 'three-shim.mjs');
const addonsShim = path.join(here, 'node_modules/three/examples/jsm/');
function rewrite(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { rewrite(p); continue; }
    if (!p.endsWith('.js') && !p.endsWith('.mjs')) continue;
    let s = fs.readFileSync(p, 'utf8');
    s = s.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/build\/three\.module\.js/g, pathToFileURL(shimPath).href);
    s = s.replace(/from 'three'/g, `from '${pathToFileURL(shimPath).href}'`);
    s = s.replace(/from 'three\/addons\//g, `from '${pathToFileURL(addonsShim).href}`);
    s = s.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/three@[\d.]+\/examples\/jsm\//g, pathToFileURL(addonsShim).href);
    fs.writeFileSync(p, s);
  }
}
rewrite(work);
// addons import 'three' bare: map it via a package in work/node_modules
fs.mkdirSync(path.join(work, 'node_modules'), { recursive: true });
fs.symlinkSync(path.join(here, 'node_modules/three'), path.join(work, 'node_modules/three'));

const html = fs.readFileSync(path.join(work, 'index.html'), 'utf8');
const dom = new JSDOM(html, { url: 'http://localhost/?debug=1' + (process.env.URLQ || ''), pretendToBeVisual: true, runScripts: 'outside-only' });
const { window } = dom;
const errors = [];
const g = globalThis;
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'Element', 'Node', 'Event', 'KeyboardEvent', 'MouseEvent', 'PointerEvent', 'CustomEvent', 'getComputedStyle', 'DOMParser', 'Image', 'HTMLImageElement', 'localStorage', 'innerWidth', 'innerHeight', 'devicePixelRatio', 'matchMedia', 'location', 'HTMLInputElement']) {
  try { if (window[k] !== undefined) Object.defineProperty(g, k, { value: window[k], configurable: true, writable: true }); } catch {}
}
window.innerWidth = 844; window.innerHeight = 390;
g.innerWidth = 844; g.innerHeight = 390;
g.matchMedia = window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
g.addEventListener = window.addEventListener.bind(window);
g.removeEventListener = window.removeEventListener.bind(window);
g.dispatchEvent = window.dispatchEvent.bind(window);
let rafQ = [];
g.requestAnimationFrame = window.requestAnimationFrame = (cb) => { rafQ.push(cb); return rafQ.length; };
g.cancelAnimationFrame = window.cancelAnimationFrame = () => {};
g.setTimeout = setTimeout; g.clearTimeout = clearTimeout;
// Fake 2D canvas context (records nothing, returns sane values)
function fake2d(canvas) {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const base = {
    canvas, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, font: '10px sans-serif', globalAlpha: 1, globalCompositeOperation: 'source-over', textAlign: 'left', textBaseline: 'alphabetic', filter: 'none', shadowBlur: 0, shadowColor: '#000', lineCap: 'butt', imageSmoothingEnabled: true,
    measureText: (t) => ({ width: String(t).length * 6 }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => ({}),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    putImageData: noop, drawImage: noop, setLineDash: noop, getLineDash: () => [],
  };
  return new Proxy(base, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
}
window.HTMLCanvasElement.prototype.getContext = function (type) {
  if (type === '2d') return (this.__ctx ||= fake2d(this));
  return null;
};
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
window.HTMLCanvasElement.prototype.toBlob = (cb) => cb(null);
// Web Audio stub
class FakeNode { constructor() { this.gain = fakeParam(); this.frequency = fakeParam(); this.Q = fakeParam(); this.detune = fakeParam(); this.playbackRate = fakeParam(); this.pan = fakeParam(); this.delayTime = fakeParam(); this.threshold = fakeParam(); this.ratio = fakeParam(); this.knee = fakeParam(); this.attack = fakeParam(); this.release = fakeParam(); this.buffer = null; this.type = ''; this.loop = false; this.curve = null; } connect(n) { return n; } disconnect() {} start() {} stop() {} addEventListener() {} set onended(f) {} }
function fakeParam() { return { value: 0, setValueAtTime() { return this; }, linearRampToValueAtTime() { return this; }, exponentialRampToValueAtTime() { return this; }, setTargetAtTime() { return this; }, cancelScheduledValues() { return this; }, cancelAndHoldAtTime() { return this; }, setValueCurveAtTime() { return this; } }; }
class FakeAudioCtx { constructor() { this.currentTime = 0; this.sampleRate = 44100; this.destination = new FakeNode(); this.state = 'running'; this.listener = {}; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } createBuffer(c, l) { return { getChannelData: () => new Float32Array(l), length: l, duration: l / 44100 }; } }
for (const m of ['createGain', 'createOscillator', 'createBufferSource', 'createBiquadFilter', 'createStereoPanner', 'createDelay', 'createDynamicsCompressor', 'createWaveShaper', 'createConvolver', 'createAnalyser', 'createPanner', 'createConstantSource']) FakeAudioCtx.prototype[m] = () => new FakeNode();
g.AudioContext = window.AudioContext = FakeAudioCtx; window.webkitAudioContext = FakeAudioCtx;
navigator.getGamepads = () => [];
g.Path2D = class { moveTo() {} lineTo() {} arc() {} closePath() {} rect() {} };

window.addEventListener('error', (e) => errors.push('window error: ' + (e.error?.stack || e.message)));
process.on('unhandledRejection', (e) => errors.push('unhandledRejection: ' + (e?.stack || e)));

const origWarn = console.warn; const origErr = console.error;
const warnings = [];
console.warn = (...a) => warnings.push(a.join(' '));
console.error = (...a) => errors.push('console.error: ' + a.join(' '));

if (process.env.PRESEED) { const o = JSON.parse(process.env.PRESEED); for (const [k, v] of Object.entries(o)) window.localStorage.setItem(k, JSON.stringify(v)); }
const entry = process.env.ENTRY || 'js/main.js';
try {
  await import(pathToFileURL(path.join(work, entry)).href);
} catch (e) {
  errors.push('import failed: ' + (e.stack || e));
}
const steps = (process.env.CLICKS ?? 'btnStartGame').split(',').filter(Boolean);
function runFrames(n) {
  for (let i = 0; i < n; i++) {
    const q = rafQ; rafQ = [];
    const t = performance.now() + i * 16;
    for (const cb of q) { try { cb(t); } catch (e) { errors.push('frame error: ' + (e.stack || e)); return; } }
  }
}
runFrames(5);
for (const id of steps) {
  const el = window.document.getElementById(id);
  if (!el) { errors.push('no element #' + id); continue; }
  try { el.click(); } catch (e) { errors.push('click #' + id + ': ' + (e.stack || e)); }
  runFrames(10);
}
// simulate some keyboard input
const keys = (process.env.KEYS ?? 'w,w,d,e,v,v,Tab,b,Escape,m,m,t').split(',');
for (const k of keys) {
  window.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, bubbles: true }));
  runFrames(8);
  window.dispatchEvent(new window.KeyboardEvent('keyup', { key: k, code: k.length === 1 ? 'Key' + k.toUpperCase() : k, bubbles: true }));
}
runFrames(frames);
const checks = [];
if (process.env.SCENARIO) {
  const mod = await import(pathToFileURL(path.resolve(process.env.SCENARIO)).href);
  const key = (k, type = 'keydown') => window.dispatchEvent(new window.KeyboardEvent(type, { key: k, bubbles: true }));
  const tap = (k) => { key(k); runFrames(2); key(k, 'keyup'); runFrames(2); };
  const vis = (id) => !window.document.getElementById(id).classList.contains('hidden');
  const check = (name, ok, info = '') => checks.push({ name, ok: !!ok, info: String(info) });
  try { await mod.default({ window, document: window.document, runFrames, tap, key, vis, check, setPad: (p) => { navigator.getGamepads = () => [p]; } }); }
  catch (e) { errors.push('scenario: ' + (e.stack || e)); }
}
await new Promise((r) => setTimeout(r, 300));
console.warn = origWarn; console.error = origErr;
const uniq = [...new Set(errors)];
const failed = checks.filter((c) => !c.ok);
console.log(JSON.stringify({ ok: uniq.length === 0 && !failed.length, checks: checks.map((c) => `${c.ok ? 'PASS' : 'FAIL'} ${c.name}${c.info ? ' (' + c.info + ')' : ''}`), errors: uniq.slice(0, 12), warnings: [...new Set(warnings)].slice(0, 6), calls: g.__shimStats || null }, null, 2));
process.exit(uniq.length || failed.length ? 1 : 0);
