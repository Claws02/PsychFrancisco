// Real headless render of the game: jsdom page + headless-gl (WebGL1, Mesa) + @napi-rs/canvas for 2D canvases.
// Usage: xvfb-run -a node shot.mjs <repoDir> <outDir> [width height]
// PLAN env: JSON array of steps, e.g. [{"click":"btnStartGame"},{"key":"Enter","frames":60,"name":"start"},{"hour":19.2,"name":"sunset"},{"stats":"start"}]
// SETTINGS env: settings JSON, e.g. {"quality":"high"}
// Writes PNG screenshots of scripted views and prints any shader/console errors as JSON.
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';

const require = createRequire(import.meta.url);
const createGL = require('gl');
const { createCanvas } = require('@napi-rs/canvas');
const { PNG } = require('pngjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(process.argv[2]);
const outDir = path.resolve(process.argv[3] || 'shots');
const W = +(process.argv[4] || 844);
const H = +(process.argv[5] || 390);
fs.mkdirSync(outDir, { recursive: true });

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
fs.cpSync(repo, work, { recursive: true, filter: (s) => !s.includes('/.git') && !s.includes('node_modules') });
const threeMain = pathToFileURL(path.join(here, 'node_modules/three/build/three.module.js')).href;
const threeAddons = pathToFileURL(path.join(here, 'node_modules/three/examples/jsm/')).href;
(function rewrite(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { if (f !== 'tools') rewrite(p); continue; }
    if (!p.endsWith('.js')) continue;
    let s = fs.readFileSync(p, 'utf8');
    s = s.replace(/from 'three'/g, `from '${threeMain}'`).replace(/from 'three\/addons\//g, `from '${threeAddons}`);
    fs.writeFileSync(p, s);
  }
})(work);
fs.mkdirSync(path.join(work, 'node_modules'), { recursive: true });
fs.symlinkSync(path.join(here, 'node_modules/three'), path.join(work, 'node_modules/three'));

const html = fs.readFileSync(path.join(work, 'index.html'), 'utf8');
const dom = new JSDOM(html, { url: 'http://localhost/?debug=1' + (process.env.URLQ || ''), pretendToBeVisual: true });
const { window } = dom;
const g = globalThis;
for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'HTMLCanvasElement', 'Element', 'Node', 'Event', 'KeyboardEvent', 'MouseEvent', 'CustomEvent', 'getComputedStyle', 'DOMParser', 'Image', 'HTMLImageElement', 'localStorage', 'location', 'HTMLInputElement']) {
  try { Object.defineProperty(g, k, { value: window[k], configurable: true, writable: true }); } catch {}
}
Object.defineProperty(window, 'innerWidth', { value: W, configurable: true });
Object.defineProperty(window, 'innerHeight', { value: H, configurable: true });
g.innerWidth = W; g.innerHeight = H;
g.devicePixelRatio = window.devicePixelRatio = 1;
g.matchMedia = window.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} });
g.addEventListener = window.addEventListener.bind(window);
g.removeEventListener = window.removeEventListener.bind(window);
g.dispatchEvent = window.dispatchEvent.bind(window);
let rafQ = [];
g.requestAnimationFrame = window.requestAnimationFrame = (cb) => (rafQ.push(cb), rafQ.length);
g.cancelAnimationFrame = window.cancelAnimationFrame = () => {};
navigator.getGamepads = () => [];
class FakeNode { constructor() { for (const k of ['gain', 'frequency', 'Q', 'detune', 'playbackRate', 'pan', 'delayTime']) this[k] = fp(); } connect(n) { return n; } disconnect() {} start() {} stop() {} }
function fp() { return { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }; }
class FakeAC { constructor() { this.currentTime = 0; this.destination = new FakeNode(); this.state = 'running'; this.sampleRate = 44100; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } createBuffer(c, l) { return { getChannelData: () => new Float32Array(l) }; } }
for (const m of ['createGain', 'createOscillator', 'createBufferSource', 'createBiquadFilter', 'createStereoPanner', 'createDelay', 'createDynamicsCompressor', 'createWaveShaper', 'createConvolver']) FakeAC.prototype[m] = () => new FakeNode();
g.AudioContext = window.AudioContext = FakeAC;

// ---- WebGL via headless-gl
const gl = createGL(W, H, { antialias: false, preserveDrawingBuffer: true, alpha: false });
if (!gl) { console.log(JSON.stringify({ ok: false, errors: ['headless-gl context failed (run under xvfb-run)'] })); process.exit(2); }
const toPixels = (src) => {
  if (src && src.__napi) {
    const c = src.__napi;
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height);
    return { w: c.width, h: c.height, data: new Uint8Array(d.data.buffer) };
  }
  if (src && src.data && src.width) return { w: src.width, h: src.height, data: new Uint8Array(src.data.buffer || src.data) };
  return null;
};
const _tex = gl.texImage2D.bind(gl);
gl.texImage2D = function (...a) {
  if (a.length === 6) {
    const px = toPixels(a[5]);
    if (px) return _tex(a[0], a[1], a[2], px.w, px.h, 0, a[3], a[4], px.data);
    return _tex(a[0], a[1], a[2], 1, 1, 0, a[3], a[4], new Uint8Array([255, 0, 255, 255]));
  }
  return _tex(...a);
};
const _sub = gl.texSubImage2D.bind(gl);
gl.texSubImage2D = function (...a) {
  if (a.length === 7) {
    const px = toPixels(a[6]);
    if (px) return _sub(a[0], a[1], a[2], a[3], px.w, px.h, a[4], a[5], px.data);
    return;
  }
  return _sub(...a);
};
const gameCanvas = window.document.getElementById('scene');
window.HTMLCanvasElement.prototype.getContext = function (type) {
  if (type === '2d') {
    const w = this.width || 300, h = this.height || 150;
    if (!this.__napi || this.__napi.width !== w || this.__napi.height !== h) {
      this.__napi = createCanvas(w, h);
      const ctx = this.__napi.getContext('2d');
      const draw = ctx.drawImage.bind(ctx);
      ctx.drawImage = (img, ...r) => (img && img.__napi ? draw(img.__napi, ...r) : img && img.tagName ? undefined : draw(img, ...r));
      const pat = ctx.createPattern.bind(ctx);
      ctx.createPattern = (img, rep) => pat(img && img.__napi ? img.__napi : img, rep);
    }
    return this.__napi.getContext('2d');
  }
  if (this === gameCanvas && (type === 'webgl' || type === 'experimental-webgl')) return gl;
  return null;
};
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:,';

const errors = [];
const origErr = console.error;
const origWarn = console.warn;
console.error = (...a) => errors.push(a.map(String).join(' ').slice(0, 2000));
console.warn = (...a) => { const t = a.map(String).join(' '); if (/shader|program|WebGL|GL_/i.test(t)) errors.push('warn: ' + t.slice(0, 1500)); };
process.on('unhandledRejection', (e) => errors.push('rejection: ' + (e?.stack || e)));

const settings = JSON.parse(process.env.SETTINGS || '{"quality":"medium"}');
window.localStorage.setItem('psych_sb_settings_v1', JSON.stringify({ version: 1, ...settings }));
try {
  await import(pathToFileURL(path.join(work, 'js/main.js')).href);
} catch (e) {
  errors.push('import failed: ' + (e.stack || e));
}
const step = (n, t0 = 0) => { for (let i = 0; i < n; i++) { const q = rafQ; rafQ = []; for (const cb of q) { try { cb(t0 + i * 16); } catch (e) { errors.push('frame: ' + (e.stack || e)); return; } } } };
function snap(name) {
  const px = new Uint8Array(W * H * 4);
  gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const png = new PNG({ width: W, height: H });
  for (let y = 0; y < H; y++) {
    const src = (H - 1 - y) * W * 4;
    png.data.set(px.subarray(src, src + W * 4), y * W * 4);
  }
  const f = path.join(outDir, name + '.png');
  fs.writeFileSync(f, PNG.sync.write(png));
  return f;
}
const hooks = g.__psychDebug;
step(3);
const shots = [];
const stats = [];
const plan = JSON.parse(process.env.PLAN || '[]');
if (!plan.length) plan.push({ name: 'title', frames: 4 });
for (const p of plan) {
  if (p.click) window.document.getElementById(p.click)?.click();
  if (p.down) [].concat(p.down).forEach((k) => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: k })));
  if (p.up) [].concat(p.up).forEach((k) => window.dispatchEvent(new window.KeyboardEvent('keyup', { key: k })));
  if (p.clickSel) window.document.querySelector(p.clickSel)?.click();
  if (p.key) { window.dispatchEvent(new window.KeyboardEvent('keydown', { key: p.key })); step(1); window.dispatchEvent(new window.KeyboardEvent('keyup', { key: p.key })); }
  // Declarative steps (no eval): hour, teleport [x,y,z], yaw, pitch, state {key: value}, stats
  const dbg = window.__psychDebug;
  try {
    if (p.hour !== undefined) dbg.atmosphere.setHour(p.hour);
    if (p.room !== undefined) (p.room ? dbg.moveInside(p.room) : dbg.moveOutside());
    if (p.teleport) dbg.getActiveActor().position.set(...p.teleport);
    if (p.yaw !== undefined) dbg.state.camYaw = p.yaw;
    if (p.pitch !== undefined) dbg.state.camPitch = p.pitch;
    if (p.state) Object.assign(dbg.state, p.state);
    if (p.vision) Object.assign(dbg.vision.st, p.vision);
    if (p.setAdd) for (const [k, vals] of Object.entries(p.setAdd)) vals.forEach((v) => dbg.state[k].add(v));
    if (p.renderBoard) dbg.renderBoard();
    if (p.stats) {
      const r = dbg.renderer;
      r.info.autoReset = false;
      r.info.reset();
      r.render(dbg.state.inside ? dbg.interiors.rooms[dbg.state.inside].scene : dbg.scene, dbg.camera);
      stats.push({ at: p.stats, calls: r.info.render.calls, triangles: r.info.render.triangles, geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs.length });
      r.info.autoReset = true;
    }
  } catch (e) {
    errors.push('plan step: ' + e.message);
  }
  step(p.frames || 4);
  if (p.name) shots.push(snap(p.name));
}
console.error = origErr; console.warn = origWarn;
const uniq = [...new Set(errors)];
console.log(JSON.stringify({ ok: !uniq.length, shots, stats, errors: uniq.slice(0, 8) }, null, 2));
process.exit(0);
