// Interiors (phase 5): the Psych office, the S.B.P.D. bullpen with Chief Vick's office and the
// interrogation room, and the Harbor Breeze Cafe. Each room is its own small THREE.Scene with its own
// lights, so the outdoor sky, ocean and fog cost nothing while you are inside. Rooms are entered through
// a door fade (main.js); the door is always on the room's +z wall.
import * as THREE from 'three';
import * as TX from './textures.js';

const WALL_H = 3.2;

const mat = (color, roughness = 0.85, metalness = 0.04) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const tmat = (set, rx, ry, color = '#ffffff', roughness = 0.9, bumpScale = 0.5) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02, bumpScale, ...TX.withRepeat(set, rx, ry) });

// Canvas texture with centred text, for wall signs and the cafe menu board
function textPanel(lines, { w = 512, h = 256, bg = '#1e3f4f', fg = '#f4cf58', size = 52 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((t, i) => {
    let px = i === 0 ? size : Math.round(size * 0.55);
    const font = () => `${i === 0 ? 900 : 600} ${px}px "Barlow Condensed", Arial, sans-serif`;
    g.font = font();
    const tw = g.measureText(t).width;
    if (tw > w * 0.92) {
      px = Math.floor((px * w * 0.92) / tw);
      g.font = font();
    }
    g.fillText(t, w / 2, (h / (lines.length + 1)) * (i + 1));
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Cork texture with little paper notes pinned on it
function corkTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#b88a5a';
  g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(90,60,30,0.25)' : 'rgba(240,200,150,0.2)';
    g.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }
  const notes = [[40, 30], [170, 50], [300, 24], [410, 60], [80, 150], [230, 140], [360, 160]];
  notes.forEach(([x, y], i) => {
    g.fillStyle = i % 3 === 0 ? '#f6f1e7' : i % 3 === 1 ? '#f4e08a' : '#dfe9f0';
    g.fillRect(x, y, 70, 56);
    g.fillStyle = '#c4473a';
    g.beginPath();
    g.arc(x + 35, y + 6, 5, 0, Math.PI * 2);
    g.fill();
  });
  g.strokeStyle = '#c4473a';
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i < notes.length - 1; i++) {
    g.moveTo(notes[i][0] + 35, notes[i][1] + 6);
    g.lineTo(notes[i + 1][0] + 35, notes[i + 1][1] + 6);
  }
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoom({ id, name, w, d, floor, wall, background = '#1a1512', surface = 'wood', exposure = 1.05, quality }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(background);
  const colliders = [];
  const occluders = [];
  const interactables = [];
  const animated = [];

  const box = (parent, x, y, z, bw, bh, bd, material, collide = false, pad = 0.3) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    if (collide) colliders.push({ minX: x - bw / 2 - pad, maxX: x + bw / 2 + pad, minZ: z - bd / 2 - pad, maxZ: z + bd / 2 + pad });
    return m;
  };
  const cyl = (parent, x, y, z, r1, r2, h, material, segs = 12) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, segs), material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Floor, ceiling and four walls (door gap in the +z wall)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floor);
  fl.rotation.x = -Math.PI / 2;
  fl.receiveShadow = true;
  scene.add(fl);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.95, emissive: '#efe9dc', emissiveIntensity: 0.3 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = WALL_H;
  scene.add(ceil);
  const wt = 0.2;
  occluders.push(box(scene, 0, WALL_H / 2, -d / 2 - wt / 2, w + wt * 2, WALL_H, wt, wall));
  occluders.push(box(scene, -w / 2 - wt / 2, WALL_H / 2, 0, wt, WALL_H, d, wall));
  occluders.push(box(scene, w / 2 + wt / 2, WALL_H / 2, 0, wt, WALL_H, d, wall));
  const gap = 1.7;
  const side = (w - gap) / 2;
  occluders.push(box(scene, -gap / 2 - side / 2, WALL_H / 2, d / 2 + wt / 2, side, WALL_H, wt, wall));
  occluders.push(box(scene, gap / 2 + side / 2, WALL_H / 2, d / 2 + wt / 2, side, WALL_H, wt, wall));
  box(scene, 0, 2.6, d / 2 + wt / 2, gap, WALL_H - 2.2, wt, wall);
  // Skirting board and the open door leaf
  const trim = mat('#5a4636', 0.8);
  box(scene, 0, 0.06, -d / 2 + 0.03, w, 0.12, 0.04, trim);
  // the door leaf stands open, flat against the inside wall
  box(scene, gap / 2 + 0.48, 1.08, d / 2 - 0.05, 0.85, 2.15, 0.06, mat('#594032'));
  // Daylight through the door: a soft bright panel
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(gap, 2.2), new THREE.MeshBasicMaterial({ color: '#fff4dc' }));
  doorGlow.position.set(0, 1.1, d / 2 + wt + 0.02);
  doorGlow.rotation.y = Math.PI;
  scene.add(doorGlow);

  // Lights: warm sky/bounce fill, a key light from the ceiling, and a point lamp on Medium/High
  scene.add(new THREE.HemisphereLight('#fff3df', '#6b5643', 1.25));
  const key = new THREE.DirectionalLight('#fff1d6', 1.1);
  key.position.set(w * 0.2, WALL_H + 4, d * 0.3);
  key.target.position.set(0, 0, 0);
  scene.add(key, key.target);
  if (quality === 'high') {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    const s = key.shadow.camera;
    s.left = -w / 2 - 1;
    s.right = w / 2 + 1;
    s.top = d / 2 + 1;
    s.bottom = -d / 2 - 1;
    s.near = 0.5;
    s.far = 20;
    key.shadow.bias = -0.0008;
  }
  if (quality !== 'low') {
    const p = new THREE.PointLight('#ffd9a0', 8, Math.max(w, d) * 0.9, 1.6);
    p.position.set(0, WALL_H - 0.5, 0);
    scene.add(p);
  }
  // Ceiling light panels
  const panelMat = new THREE.MeshStandardMaterial({ color: '#fffbe9', emissive: '#fff3cc', emissiveIntensity: 0.9 });
  [-w / 4, w / 4].forEach((x) => box(scene, x, WALL_H - 0.03, 0, 1.6, 0.04, 0.6, panelMat).castShadow = false);

  const minX = -w / 2 + 0.4;
  const maxX = w / 2 - 0.4;
  const minZ = -d / 2 + 0.4;
  const maxZ = d / 2 - 0.3;
  const room = {
    id,
    name,
    scene,
    w,
    d,
    surface,
    exposure,
    occluders,
    interactables,
    spawn: { x: 0, z: d / 2 - 2.8, yaw: Math.PI },
    exit: { x: 0, z: d / 2 - 0.7 },
    isBlocked(x, z, r = 0.5) {
      if (x < minX + r - 0.4 || x > maxX - r + 0.4 || z < minZ + r - 0.4 || z > maxZ - r + 0.4) {
        // the doorway lets you reach the exit trigger
        if (!(Math.abs(x) < 0.8 && z < d / 2 + 0.3 && z > minZ)) return true;
      }
      for (const c of colliders) if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
      return false;
    },
    // Keep the follow camera inside the room and under the ceiling
    clampCamera(v) {
      v.x = Math.min(w / 2 - 0.35, Math.max(-w / 2 + 0.35, v.x));
      v.z = Math.min(d / 2 - 0.25, Math.max(-d / 2 + 0.35, v.z));
      v.y = Math.min(WALL_H - 0.35, Math.max(0.8, v.y));
      return v;
    },
    update(dt, t) {
      animated.forEach((fn) => fn(dt, t));
    }
  };
  return { room, box, cyl, colliders, interactables, animated };
}

export function createInteriors({ quality = 'medium' } = {}) {
  const TS = TX.texSize(quality);
  const planks = TX.planks(TS);
  const concrete = TX.concrete(TS);
  const stucco = TX.stucco(TS);
  const rooms = {};

  // ---------- PSYCH OFFICE ----------
  {
    const { room, box, cyl, interactables, animated } = createRoom({
      id: 'psych',
      name: 'Psych office',
      w: 12,
      d: 9,
      floor: tmat(planks, 3, 3, '#e3c49a', 0.85, 0.6),
      wall: tmat(stucco, 3, 1, '#f3e6c9', 0.95, 0.3),
      surface: 'wood',
      quality
    });
    const S = room.scene;
    const wood = mat('#7a5638', 0.7);
    const dark = mat('#2a3640', 0.7);
    // Two desks facing the door, with laptops and lamps
    [[-3.2, -2.2, '#3d8566'], [2.2, -2.2, '#c4473a']].forEach(([x, z, c]) => {
      box(S, x, 0.76, z, 2.2, 0.08, 1.1, wood, true);
      [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].forEach(([dx, dz]) => box(S, x + dx, 0.37, z + dz, 0.07, 0.74, 0.07, wood));
      box(S, x - 0.3, 0.82, z, 0.6, 0.03, 0.4, dark);
      const screen = box(S, x - 0.3, 1.0, z - 0.2, 0.6, 0.38, 0.03, new THREE.MeshStandardMaterial({ color: '#0d1a20', emissive: c, emissiveIntensity: 0.35 }));
      screen.rotation.x = -0.2;
      cyl(S, x + 0.7, 0.95, z - 0.2, 0.12, 0.16, 0.3, mat(c));
      box(S, x, 0.48, z + 0.95, 0.55, 0.08, 0.55, dark);
      box(S, x, 0.8, z + 1.2, 0.55, 0.6, 0.06, dark);
    });
    // Teal couch and coffee table
    box(S, -3.8, 0.35, 2.6, 2.6, 0.5, 0.9, mat('#3a7c86', 0.9), true);
    box(S, -3.8, 0.8, 2.95, 2.6, 0.6, 0.22, mat('#3a7c86', 0.9));
    box(S, -3.8, 0.33, 1.4, 1.3, 0.08, 0.6, wood);
    // Case board wall (opens the corkboard)
    const cork = box(S, 3.2, 1.75, -4.42, 3.6, 1.8, 0.06, new THREE.MeshStandardMaterial({ map: corkTexture(), roughness: 0.95 }));
    cork.castShadow = false;
    box(S, 3.2, 1.75, -4.46, 3.8, 2.0, 0.04, wood);
    interactables.push({ kind: 'board', x: 3.2, z: -3.4, label: 'Open the case board' });
    // Pineapple shelf on the west wall: 15 spots, filled as you find golden pineapples
    const shelfX = -5.75;
    for (let r = 0; r < 3; r++) box(S, shelfX, 0.9 + r * 0.62, 0, 0.36, 0.05, 3.4, wood);
    box(S, shelfX - 0.15, 1.55, 0, 0.05, 1.6, 3.5, wood);
    const gold = new THREE.MeshStandardMaterial({ color: '#f4c84a', metalness: 0.75, roughness: 0.28, emissive: '#7a5a12', emissiveIntensity: 0.25 });
    const leafMat = mat('#3d8566', 0.6);
    const shelfSlots = [];
    for (let i = 0; i < 15; i++) {
      const g = new THREE.Group();
      g.position.set(shelfX + 0.02, 0.93 + Math.floor(i / 5) * 0.62 + 0.14, -1.3 + (i % 5) * 0.65);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), gold);
      body.scale.set(1, 1.35, 1);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), leafMat);
      crown.position.y = 0.2;
      g.add(body, crown);
      g.visible = false;
      S.add(g);
      shelfSlots.push(g);
    }
    // Empty-slot markers so the shelf reads as a collection
    for (let i = 0; i < 15; i++) {
      const m = box(S, shelfX + 0.02, 0.935 + Math.floor(i / 5) * 0.62, -1.3 + (i % 5) * 0.65, 0.22, 0.01, 0.22, mat('#4a3426', 0.9));
      m.castShadow = false;
    }
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.32), new THREE.MeshStandardMaterial({ map: textPanel(['PINEAPPLE SHELF'], { h: 128, size: 72 }) }));
    plaque.position.set(shelfX + 0.2, 2.55, 0);
    plaque.rotation.y = Math.PI / 2;
    S.add(plaque);
    interactables.push({ kind: 'shelf', x: -4.9, z: 0, label: 'Pineapple shelf' });
    room.setShelf = (n) => shelfSlots.forEach((g, i) => (g.visible = i < n));
    // Window with blinds on the back wall, water cooler, mini fridge, fan
    const win = box(S, -2.0, 1.8, -4.47, 2.4, 1.3, 0.04, new THREE.MeshStandardMaterial({ color: '#cfe8f0', emissive: '#bfe3f0', emissiveIntensity: 0.6 }));
    win.castShadow = false;
    for (let i = 0; i < 9; i++) box(S, -2.0, 1.2 + i * 0.14, -4.42, 2.4, 0.04, 0.03, mat('#f0ece2')).castShadow = false;
    cyl(S, 5.4, 0.55, 3.6, 0.22, 0.22, 1.1, mat('#e8eef2'));
    cyl(S, 5.4, 1.3, 3.6, 0.18, 0.12, 0.45, new THREE.MeshStandardMaterial({ color: '#8fc8e8', transparent: true, opacity: 0.7 }));
    box(S, 5.3, 0.45, -3.8, 0.8, 0.9, 0.7, mat('#dfe3e6'), true);
    const fan = new THREE.Group();
    fan.position.set(0, WALL_H - 0.35, 0.8);
    S.add(fan);
    cyl(fan, 0, 0.15, 0, 0.03, 0.03, 0.3, dark, 6);
    for (let i = 0; i < 4; i++) {
      const b = box(fan, 0, 0, 0, 1.3, 0.02, 0.2, wood);
      b.rotation.y = (i * Math.PI) / 2;
      b.position.set(Math.cos((i * Math.PI) / 2) * 0.6, 0, -Math.sin((i * Math.PI) / 2) * 0.6);
    }
    animated.push((dt) => (fan.rotation.y += dt * 2.2));
    // Original wall art: framed coastline print and a neon pineapple
    box(S, 5.88, 1.9, 0, 0.04, 1.0, 1.5, mat('#4699c9'));
    const neon = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 6, 20), new THREE.MeshStandardMaterial({ color: '#f4c84a', emissive: '#f4c84a', emissiveIntensity: 1.4 }));
    neon.scale.set(0.8, 1.15, 1);
    neon.position.set(-0.2, 2.2, -4.45);
    S.add(neon);
    rooms.psych = room;
  }

  // ---------- S.B.P.D. BULLPEN ----------
  {
    const { room, box, cyl, interactables, colliders } = createRoom({
      id: 'sbpd',
      name: 'S.B.P.D. bullpen',
      w: 18,
      d: 13,
      floor: tmat(concrete, 4, 3, '#c9d0d4', 0.75, 0.3),
      wall: tmat(stucco, 4, 1, '#dfe5e8', 0.95, 0.2),
      background: '#14191c',
      surface: 'concrete',
      exposure: 1.0,
      quality
    });
    const S = room.scene;
    const desk = mat('#8a8f94', 0.6, 0.3);
    const dark = mat('#2a3640', 0.7);
    // Bullpen desks with monitors (Lassiter's and O'Hara's at the front)
    [[-5.2, 1.0], [-1.0, 1.0], [-5.2, 3.6], [-1.0, 3.6]].forEach(([x, z], i) => {
      box(S, x, 0.76, z, 2.0, 0.08, 1.0, desk, true, 0.25);
      box(S, x, 0.38, z - 0.45, 2.0, 0.76, 0.06, desk);
      const mon = box(S, x + 0.3, 1.08, z - 0.25, 0.7, 0.42, 0.05, new THREE.MeshStandardMaterial({ color: '#0d1a20', emissive: '#4699c9', emissiveIntensity: 0.3 }));
      mon.rotation.x = -0.15;
      box(S, x - 0.5, 0.84, z, 0.4, 0.08, 0.3, i % 2 ? mat('#f6f1e7') : mat('#e8d9a8'));
    });
    // Chief's glass office in the north-east corner
    const glass = new THREE.MeshStandardMaterial({ color: '#a9cbd6', transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.3 });
    box(S, 3.6, 1.6, -3.9, 0.08, WALL_H, 5.2, glass);
    box(S, 6.9, 1.6, -1.3, 4.0, WALL_H, 0.08, glass);
    colliders.push({ minX: 3.3, maxX: 3.9, minZ: -6.5, maxZ: -1.3 }, { minX: 4.9, maxX: 9, minZ: -1.6, maxZ: -1.0 });
    box(S, 6.6, 0.76, -4.4, 2.2, 0.08, 1.1, mat('#5c4430', 0.6), true, 0.25);
    box(S, 6.6, 0.38, -4.95, 2.2, 0.76, 0.06, mat('#5c4430', 0.6));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.3), new THREE.MeshStandardMaterial({ map: textPanel(['CHIEF OF POLICE'], { h: 128, size: 66, bg: '#1b3552' }) }));
    sign.position.set(4.6, 2.4, -1.25);
    S.add(sign);
    // Interrogation room (north-west): solid walls, a one-way mirror facing the bullpen, and a doorway
    // in its east wall (z -2.5 .. -1.3) from the bullpen
    const iwall = mat('#9aa3a8', 0.9);
    room.occluders.push(
      box(S, -3.4, WALL_H / 2, -4.5, 0.15, WALL_H, 4.0, iwall),
      box(S, -8.1, WALL_H / 2, -1.3, 1.8, WALL_H, 0.15, iwall),
      box(S, -4.35, WALL_H / 2, -1.3, 1.9, WALL_H, 0.15, iwall)
    );
    box(S, -3.4, 2.75, -1.9, 0.15, 0.9, 1.2, iwall);
    const mirror = box(S, -6.15, 1.55, -1.3, 2.0, 1.2, 0.05, new THREE.MeshStandardMaterial({ color: '#1a2328', roughness: 0.05, metalness: 0.9 }));
    mirror.castShadow = false;
    room.occluders.push(mirror, box(S, -6.15, 0.475, -1.3, 2.0, 0.95, 0.15, iwall), box(S, -6.15, 2.68, -1.3, 2.0, 1.04, 0.15, iwall));
    colliders.push({ minX: -3.7, maxX: -3.1, minZ: -6.5, maxZ: -2.5 }, { minX: -9, maxX: -3.4, minZ: -1.6, maxZ: -1.0 });
    box(S, -6.15, 0.76, -4.0, 0.9, 0.06, 1.6, mat('#6f767a', 0.5, 0.4), true, 0.15);
    [[-6.6, -4.0], [-5.7, -4.0]].forEach(([x, z]) => cyl(S, x, 0.38, z, 0.03, 0.03, 0.76, dark, 6));
    box(S, -7.6, 0.46, -4.0, 0.45, 0.06, 0.45, dark);
    box(S, -4.9, 0.46, -4.0, 0.45, 0.06, 0.45, dark);
    const hang = cyl(S, -6.15, 2.6, -4.0, 0.25, 0.4, 0.25, new THREE.MeshStandardMaterial({ color: '#2a2a2a', emissive: '#ffe7b0', emissiveIntensity: 0.6 }), 12);
    hang.castShadow = false;
    interactables.push({ kind: 'interrogate', x: -4.6, z: -3.0, label: 'Interrogation room: bring in a suspect' });
    room.interrogation = { suspect: { x: -7.7, z: -4.0 }, hero: { x: -4.6, z: -4.0 } };
    // Evidence lockers, coffee station, wall sign
    for (let i = 0; i < 6; i++) box(S, 8.75, 1.0, 1.0 + i * 0.7, 0.45, 2.0, 0.66, mat(i % 2 ? '#56606a' : '#4b545d', 0.5, 0.5));
    colliders.push({ minX: 8.2, maxX: 9, minZ: 0.6, maxZ: 5.2 });
    box(S, 8.6, 0.5, -0.4, 0.7, 1.0, 1.2, mat('#5c4430'), true, 0.2);
    cyl(S, 8.6, 1.15, -0.6, 0.12, 0.14, 0.3, mat('#2a2a2a'));
    const wallSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.7), new THREE.MeshStandardMaterial({ map: textPanel(['S.B.P.D.', 'TO PROTECT AND SERVE'], { h: 256, size: 96, bg: '#1b3552' }) }));
    wallSign.position.set(0, 2.4, -6.48);
    S.add(wallSign);
    interactables.push({ kind: 'note', x: 8.0, z: 2.6, label: 'Evidence lockers', text: 'Locked. Lassiter labelled every one himself, alphabetically and by threat level.' });
    rooms.sbpd = room;
  }

  // ---------- HARBOR BREEZE CAFE ----------
  {
    const { room, box, cyl, interactables, animated, colliders } = createRoom({
      id: 'cafe',
      name: 'Harbor Breeze Cafe',
      w: 11,
      d: 7,
      floor: tmat(planks, 3, 2, '#d7b48c', 0.8, 0.6),
      wall: tmat(stucco, 3, 1, '#f6e3cf', 0.95, 0.3),
      surface: 'wood',
      exposure: 1.08,
      quality
    });
    const S = room.scene;
    const coral = mat('#ef765e', 0.7);
    const wood = mat('#8a5f3c', 0.7);
    // Counter with a glass pastry case and an espresso machine
    box(S, -1.0, 0.55, -2.0, 6.0, 1.1, 0.8, coral, true, 0.25);
    box(S, -1.0, 1.13, -2.0, 6.2, 0.06, 0.9, wood);
    box(S, 1.0, 1.4, -2.0, 1.6, 0.5, 0.7, new THREE.MeshStandardMaterial({ color: '#cfe8f0', transparent: true, opacity: 0.35, roughness: 0.05 }));
    ['#f4c84a', '#c4473a', '#e8d9a8', '#8a5f3c'].forEach((c, i) => cyl(S, 0.5 + i * 0.35, 1.25, -2.0, 0.1, 0.1, 0.12, mat(c), 10));
    box(S, -2.8, 1.45, -2.15, 1.0, 0.6, 0.5, mat('#c9ced2', 0.3, 0.8));
    const led = box(S, -2.8, 1.6, -1.89, 0.5, 0.06, 0.02, new THREE.MeshStandardMaterial({ color: '#4fd1be', emissive: '#4fd1be', emissiveIntensity: 1.2 }));
    led.castShadow = false;
    // Steam puff above the espresso machine
    const steamMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false });
    const steam = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), steamMat);
    S.add(steam);
    animated.push((dt, t) => {
      const k = (t * 0.6) % 1;
      steam.position.set(-2.8, 1.8 + k * 0.6, -2.1);
      steam.scale.setScalar(0.6 + k * 1.4);
      steamMat.opacity = 0.3 * (1 - k);
    });
    // Menu board (original items)
    const menu = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 1.3),
      new THREE.MeshStandardMaterial({ map: textPanel(['HARBOR BREEZE', 'ESPRESSO · COLD BREW', 'PINEAPPLE SMOOTHIE · FISH TACOS'], { w: 1024, h: 512, bg: '#20302c', fg: '#f6f1e7', size: 104 }) })
    );
    menu.position.set(-1.0, 2.35, -3.47);
    S.add(menu);
    interactables.push({ kind: 'counter', x: -1.0, z: -0.9, label: 'Order at the counter' });
    // Tables and stools
    [[-3.6, 1.4], [0.6, 1.6], [3.8, 0.2]].forEach(([x, z]) => {
      cyl(S, x, 0.74, z, 0.55, 0.55, 0.05, mat('#f6f1e7'), 16);
      cyl(S, x, 0.37, z, 0.05, 0.05, 0.74, mat('#2a2a2a'), 6);
      colliders.push({ minX: x - 0.85, maxX: x + 0.85, minZ: z - 0.85, maxZ: z + 0.85 });
      [[0.8, 0], [-0.8, 0]].forEach(([dx, dz]) => cyl(S, x + dx, 0.45, z + dz, 0.2, 0.2, 0.08, coral, 10));
    });
    // Surfboard on the wall and potted palm
    const board = box(S, 5.38, 1.7, -1.4, 0.06, 2.2, 0.55, mat('#4fd1be', 0.5));
    board.rotation.x = 0.08;
    cyl(S, 4.8, 0.3, 2.8, 0.3, 0.25, 0.6, mat('#c4673e'), 10);
    cyl(S, 4.8, 1.1, 2.8, 0.05, 0.05, 1.2, mat('#6b4b2e'), 6);
    const fr = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), mat('#3d8566', 0.8));
    fr.scale.y = 0.6;
    fr.position.set(4.8, 1.8, 2.8);
    S.add(fr);
    rooms.cafe = room;
  }
  return {
    rooms,
    // Outdoor door triggers: stand near and press E
    doors: [
      { room: 'psych', x: -34, z: 8.8, label: 'Enter the Psych office', exitTo: { x: -34, z: 9.6, yaw: 0 } },
      { room: 'sbpd', x: 42, z: 7.2, label: 'Enter the S.B.P.D.', exitTo: { x: 42, z: 8.2, yaw: 0 } },
      { room: 'cafe', x: -24, z: -28.4, label: 'Enter Harbor Breeze Cafe', exitTo: { x: -24, z: -27.6, yaw: 0 } }
    ]
  };
}
