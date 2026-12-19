// Procedural canvas textures: albedo + bump (+ roughness) generated at load. No image files.
// Each maker returns { map, bumpMap, roughnessMap? } ready to drop into MeshStandardMaterial.
import * as THREE from 'three';

// Small deterministic RNG so the town looks the same every load.
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

// Tileable value noise on a size x size lattice.
function makeNoise(size, cells, seed) {
  const r = rng(seed);
  const g = new Float32Array(cells * cells);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const at = (x, y) => g[((y % cells) + cells) % cells * cells + (((x % cells) + cells) % cells)];
  const smooth = (t) => t * t * (3 - 2 * t);
  return (px, py) => {
    const fx = (px / size) * cells;
    const fy = (py / size) * cells;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const tx = smooth(fx - x0);
    const ty = smooth(fy - y0);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

function fbm(size, seed, octaves = 4, base = 4) {
  const layers = [];
  for (let o = 0; o < octaves; o++) layers.push(makeNoise(size, base << o, seed + o * 101));
  return (x, y) => {
    let v = 0;
    let amp = 0.5;
    let tot = 0;
    for (const n of layers) {
      v += n(x, y) * amp;
      tot += amp;
      amp *= 0.5;
    }
    return v / tot;
  };
}

function canvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Paint pixels with fn(x, y) -> [r,g,b] or a gray number.
function paint(size, fn) {
  const c = canvas(size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = fn(x, y);
      const i = (y * size + x) * 4;
      if (typeof v === 'number') {
        const g = Math.max(0, Math.min(255, v * 255));
        d[i] = d[i + 1] = d[i + 2] = g;
      } else {
        d[i] = v[0];
        d[i + 1] = v[1];
        d[i + 2] = v[2];
      }
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function tex(c, repeat, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const mix = (a, b, t) => a + (b - a) * t;
const tint = (rgb, k) => [rgb[0] * k, rgb[1] * k, rgb[2] * k];
const lerpRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const cache = new Map();
function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

// ---------------- Makers ----------------

// Hand-troweled Spanish stucco: soft blotches + fine grit. White base so a material colour can tint it.
export function stucco(size = 256) {
  return cached('stucco' + size, () => {
    const n = fbm(size, 11, 5, 4);
    const grit = makeNoise(size, size / 2, 12);
    const h = (x, y) => n(x, y) * 0.75 + grit(x, y) * 0.25;
    const albedo = paint(size, (x, y) => {
      const v = 0.86 + (n(x, y) - 0.5) * 0.22 + (grit(x, y) - 0.5) * 0.06;
      return [255 * v, 252 * v, 246 * v];
    });
    return { map: tex(albedo, [1, 1]), bumpMap: tex(paint(size, h), [1, 1], false) };
  });
}

// Clay barrel roof tiles in courses, with per-tile colour variation.
export function terracotta(size = 256) {
  return cached('terra' + size, () => {
    const n = fbm(size, 21, 3, 8);
    const r = rng(22);
    const rows = 8;
    const cols = 8;
    const shade = [];
    for (let i = 0; i < rows * cols; i++) shade.push(0.82 + r() * 0.3);
    const base = hexToRgb('#c8664a');
    const albedo = paint(size, (x, y) => {
      const row = Math.floor((y / size) * rows);
      const off = row % 2 ? 0.5 : 0;
      const u = ((x / size) * cols + off) % cols;
      const col = Math.floor(u);
      const fu = u - col;
      const fv = ((y / size) * rows) % 1;
      const barrel = Math.sin(fu * Math.PI); // rounded tile
      const lip = fv > 0.86 ? 0.65 : 1; // shadow under the next course
      const k = shade[row * cols + col] * (0.62 + barrel * 0.38) * lip * (0.9 + n(x, y) * 0.2);
      return tint(base, k);
    });
    const bump = paint(size, (x, y) => {
      const row = Math.floor((y / size) * rows);
      const off = row % 2 ? 0.5 : 0;
      const fu = (((x / size) * cols + off) % cols) % 1;
      const fv = ((y / size) * rows) % 1;
      return Math.sin(fu * Math.PI) * (fv > 0.86 ? 0.2 : 1);
    });
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false) };
  });
}

// Weathered pier planks with gaps, grain and nail heads.
export function planks(size = 256) {
  return cached('planks' + size, () => {
    const grain = fbm(size, 31, 4, 4);
    const r = rng(32);
    const boards = 8;
    const tones = [];
    for (let i = 0; i < boards; i++) tones.push(0.78 + r() * 0.3);
    const base = hexToRgb('#a47c55');
    const gray = hexToRgb('#8f8577');
    const albedo = paint(size, (x, y) => {
      const b = Math.floor((x / size) * boards);
      const fx = ((x / size) * boards) % 1;
      const gap = fx < 0.05 || fx > 0.97;
      if (gap) return [40, 32, 26];
      const streak = Math.sin((y / size) * 60 + grain(x * 0.3, y) * 9) * 0.5 + 0.5;
      const weather = grain(x, y);
      const c = lerpRgb(base, gray, Math.min(1, weather * 0.9));
      const nail = (Math.abs(fx - 0.5) < 0.03 && (y % (size / 2)) < 3) ? 0.45 : 1;
      return tint(c, tones[b] * (0.88 + streak * 0.12) * nail);
    });
    const bump = paint(size, (x, y) => {
      const fx = ((x / size) * boards) % 1;
      if (fx < 0.05 || fx > 0.97) return 0;
      return 0.6 + Math.sin((y / size) * 60 + grain(x * 0.3, y) * 9) * 0.15 + grain(x, y) * 0.25;
    });
    const rough = paint(size, (x, y) => 0.75 + grain(x, y) * 0.25);
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false), roughnessMap: tex(rough, [1, 1], false) };
  });
}

// Asphalt: aggregate speckle, tar patches and darker tyre-wear bands along the length (v axis).
export function asphalt(size = 256) {
  return cached('asphalt' + size, () => {
    const n = fbm(size, 41, 4, 6);
    const speck = makeNoise(size, size, 42);
    const albedo = paint(size, (x, y) => {
      const wear = Math.exp(-Math.pow((x / size - 0.3) * 9, 2)) + Math.exp(-Math.pow((x / size - 0.7) * 9, 2));
      const patch = 1 - Math.max(0, n(x, y) - 0.62) * 0.35; // soft tar patches
      const v = (0.33 + (n(x, y) - 0.5) * 0.08 + (speck(x, y) - 0.5) * 0.12) * patch * (1 - wear * 0.12);
      return [255 * v * 0.95, 255 * v, 255 * v * 1.04];
    });
    const bump = paint(size, (x, y) => speck(x, y) * 0.7 + n(x, y) * 0.3);
    const rough = paint(size, (x, y) => 0.8 + speck(x, y) * 0.2);
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false), roughnessMap: tex(rough, [1, 1], false) };
  });
}

// Wind-blown sand ripples.
export function sand(size = 256) {
  return cached('sand' + size, () => {
    const n = fbm(size, 51, 4, 4);
    const grain = makeNoise(size, size, 52);
    const base = hexToRgb('#e4cf9f');
    const ripple = (x, y) => Math.sin((y / size) * Math.PI * 2 * 14 + n(x, y) * 7) * 0.5 + 0.5;
    const albedo = paint(size, (x, y) => tint(base, 0.9 + ripple(x, y) * 0.07 + (grain(x, y) - 0.5) * 0.08 + (n(x, y) - 0.5) * 0.1));
    const bump = paint(size, (x, y) => ripple(x, y) * 0.8 + grain(x, y) * 0.2);
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false) };
  });
}

// Lawn / planted strips: clumpy greens with dry patches.
export function grass(size = 256) {
  return cached('grass' + size, () => {
    const n = fbm(size, 61, 5, 4);
    const blade = makeNoise(size, size, 62);
    const lush = hexToRgb('#7fae7f');
    const dry = hexToRgb('#b4b07a');
    const albedo = paint(size, (x, y) => tint(lerpRgb(lush, dry, Math.max(0, n(x, y) - 0.45) * 1.6), 0.85 + blade(x, y) * 0.25));
    const bump = paint(size, (x, y) => blade(x, y));
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false) };
  });
}

// Concrete sidewalk with expansion joints.
export function concrete(size = 256) {
  return cached('concrete' + size, () => {
    const n = fbm(size, 71, 4, 6);
    const speck = makeNoise(size, size, 72);
    const albedo = paint(size, (x, y) => {
      const joint = x % (size / 2) < 2 || y % (size / 2) < 2 ? 0.7 : 1;
      const v = (0.84 + (n(x, y) - 0.5) * 0.12 + (speck(x, y) - 0.5) * 0.05) * joint;
      return [255 * v, 248 * v, 232 * v];
    });
    const bump = paint(size, (x, y) => (x % (size / 2) < 2 || y % (size / 2) < 2 ? 0 : 0.5 + speck(x, y) * 0.3));
    return { map: tex(albedo, [1, 1]), bumpMap: tex(bump, [1, 1], false) };
  });
}

// Palm frond: alpha-cut leaflets on a midrib (used on a plane with alphaTest).
export function frond(size = 128) {
  return cached('frond' + size, () => {
    const c = canvas(size);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = '#2f6b48';
    ctx.lineWidth = size * 0.035;
    ctx.beginPath();
    ctx.moveTo(size / 2, size);
    ctx.lineTo(size / 2, 0);
    ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const y = size - (i / 18) * size;
      const len = size * 0.46 * Math.sin(((i + 1) / 19) * Math.PI);
      ctx.strokeStyle = i % 2 ? '#3f8a5c' : '#4a9a66';
      ctx.lineWidth = size * 0.05;
      ctx.beginPath();
      ctx.moveTo(size / 2, y);
      ctx.lineTo(size / 2 - len, y - size * 0.08);
      ctx.moveTo(size / 2, y);
      ctx.lineTo(size / 2 + len, y - size * 0.08);
      ctx.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { map: t };
  });
}

// Night window glow: warm interiors with a few dark panes and a cross mullion.
export function windowGlow(size = 128) {
  return cached('window' + size, () => {
    const r = rng(81);
    const c = canvas(size);
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#ffd99a');
    g.addColorStop(1, '#f0a85c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(60,40,30,0.55)';
    ctx.fillRect(size * 0.46, 0, size * 0.08, size);
    ctx.fillRect(0, size * 0.46, size, size * 0.08);
    // curtain silhouette
    ctx.fillStyle = `rgba(120,70,50,${0.25 + r() * 0.3})`;
    ctx.fillRect(0, 0, size * 0.22, size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return { map: t };
  });
}

// Configure repeat on a copy so several meshes can share the canvas with different tiling.
export function withRepeat(set, rx, ry) {
  const out = {};
  for (const [k, t] of Object.entries(set)) {
    if (!t) continue;
    const c = t.clone();
    c.repeat.set(rx, ry);
    c.wrapS = c.wrapT = THREE.RepeatWrapping;
    c.needsUpdate = true;
    out[k] = c;
  }
  return out;
}

// Texture size by quality: crisper on High, lighter on phones.
export function texSize(qualityKey) {
  return qualityKey === 'high' ? 512 : 256;
}
