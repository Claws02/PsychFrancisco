import * as THREE from 'three';
import * as TX from './textures.js';
import { createOceanMaterial, createSkyMaterial } from './shaders.js';
import { QUALITY } from './settings.js';
import { buildDistricts, hillHeight, onDock } from './districts.js';

const mat = (color, roughness = 0.88, metalness = 0.04) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

// Textured material: a procedural set (map/bump/rough) tiled rx by ry, tinted by color.
const tmat = (set, rx, ry, color = '#ffffff', roughness = 0.9, bumpScale = 0.6) => {
  const t = TX.withRepeat(set, rx, ry);
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02, bumpScale, ...t });
};

// Collects many copies of the same mesh and emits one InstancedMesh per (geometry, material) pair.
function createInstancer(scene) {
  const groups = new Map();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3(1, 1, 1);
  return {
    add(key, geometry, material, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, color = null) {
      if (!groups.has(key)) groups.set(key, { geometry, material, mats: [], colors: [], shadow: true });
      e.set(rx, ry, rz);
      q.setFromEuler(e);
      m4.compose(v.set(x, y, z), q, sc.set(sx, sy, sz));
      const g = groups.get(key);
      g.mats.push(m4.clone());
      g.colors.push(color);
    },
    noShadow(key) {
      if (groups.has(key)) groups.get(key).shadow = false;
    },
    build() {
      const out = {};
      groups.forEach((g, key) => {
        const im = new THREE.InstancedMesh(g.geometry, g.material, g.mats.length);
        g.mats.forEach((m, i) => im.setMatrixAt(i, m));
        if (g.colors.some(Boolean)) {
          const c = new THREE.Color();
          g.colors.forEach((col, i) => im.setColorAt(i, c.set(col || '#ffffff')));
        }
        im.castShadow = g.shadow;
        im.receiveShadow = true;
        im.instanceMatrix.needsUpdate = true;
        scene.add(im);
        out[key] = im;
      });
      return out;
    }
  };
}

// Uniform grid so collision checks only test nearby boxes instead of every collider in town.
function createCollisionGrid(colliders, cell = 8) {
  const grid = new Map();
  const key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
  colliders.forEach((c, i) => {
    for (let cx = Math.floor(c.minX / cell); cx <= Math.floor(c.maxX / cell); cx++) {
      for (let cz = Math.floor(c.minZ / cell); cz <= Math.floor(c.maxZ / cell); cz++) {
        const k = key(cx, cz);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(i);
      }
    }
  });
  return (x, z, r) => {
    const x0 = Math.floor((x - r) / cell);
    const x1 = Math.floor((x + r) / cell);
    const z0 = Math.floor((z - r) / cell);
    const z1 = Math.floor((z + r) / cell);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cz = z0; cz <= z1; cz++) {
        const list = grid.get(key(cx, cz));
        if (!list) continue;
        for (const i of list) {
          const c = colliders[i];
          if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
        }
      }
    }
    return false;
  };
}

export function buildSantaBarbaraWorld(scene, cluesData, pineapplesData, { quality = 'medium' } = {}) {
  const Q = QUALITY[quality] || QUALITY.medium;
  const TS = TX.texSize(quality);
  const inst = createInstancer(scene);
  const colliders = []; // { minX, maxX, minZ, maxZ }
  const occluders = []; // meshes the follow camera must not pass through
  const animated = {
    palms: [],
    boats: [],
    clouds: [],
    gulls: [],
    traffic: [],
    lampLights: [],
    clueProps: new Map(),
    pineappleProps: new Map(),
    scentParticles: [],
    fronds: null,
    gullWings: null
  };

  // Ground height for placing episode props (wharf/dock planks and the lighthouse hill)
  const groundAt = (x, z) => (z < -33.5 && Math.abs(x) < 8.5) || (z < -38.4 && onDock(x, z)) ? 0.22 : hillHeight(x, z);

  const addBox = (parent, x, y, z, w, h, d, material, collide = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) {
      occluders.push(m);
      colliders.push({
        minX: x - w / 2 - 0.35,
        maxX: x + w / 2 + 0.35,
        minZ: z - d / 2 - 0.35,
        maxZ: z + d / 2 + 0.35
      });
    }
    return m;
  };

  const addCyl = (parent, x, y, z, r1, r2, h, material, segs = 12) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, segs), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const signMats = [];
  const makeSign = (text, x, y, z, w, h, bg = '#1e3f4f', fg = '#f4cf58', rotY = 0) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = fg;
    ctx.font = '900 66px "Barlow Condensed", Arial, sans-serif';
    // Shrink long names so they always fit inside the frame
    const tw = ctx.measureText(text).width;
    if (tw > 460) ctx.font = `900 ${Math.floor((66 * 460) / tw)}px "Barlow Condensed", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    // Lit like the buildings by day, with a soft glow after dark (emissive follows the lamps)
    const signMat = new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.25, roughness: 0.6 });
    signMats.push(signMat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat);
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    scene.add(m);
    return m;
  };

  const stuccoSet = TX.stucco(TS);
  const terraSet = TX.terracotta(TS);
  const mats = {
    grass: tmat(TX.grass(TS), 60, 38, '#ffffff', 0.95, 0.4),
    road: tmat(TX.asphalt(TS), 1, 1, '#ffffff', 0.92, 0.5), // per-road repeat set below
    sidewalk: tmat(TX.concrete(TS), 20, 1, '#ffffff', 0.9, 0.4),
    sand: tmat(TX.sand(TS), 40, 3, '#ffffff', 0.97, 0.8),
    wood: tmat(TX.planks(TS), 4, 8, '#ffffff', 0.9, 0.7),
    woodDark: mat('#6c4f35', 0.9),
    glass: new THREE.MeshStandardMaterial({ color: '#78b4be', roughness: 0.18, metalness: 0.45 }),
    window: new THREE.MeshStandardMaterial({
      color: '#5f8f9a', roughness: 0.15, metalness: 0.5,
      emissive: '#ffffff', emissiveMap: TX.windowGlow(128).map, emissiveIntensity: 0
    }),
    frame: mat('#efe6d2', 0.8),
    terracotta: tmat(terraSet, 3, 3, '#ffffff', 0.85, 0.9),
    dark: mat('#22333d', 0.85),
    yellow: mat('#f4c84a', 0.5)
  };
  // Asphalt with wear bands running along the road. alongX rotates the texture for east-west roads.
  const roadMat = (len, width, alongX = false) => {
    const m = tmat(TX.asphalt(TS), width / 6, len / 6, '#ffffff', 0.92, 0.5);
    if (alongX) ['map', 'bumpMap', 'roughnessMap'].forEach((k) => m[k] && (m[k].rotation = Math.PI / 2));
    return m;
  };
  const wallMats = new Map();
  const wallMat = (color, w, h) => {
    const k = `${color}|${Math.round(w)}|${Math.round(h)}`;
    if (!wallMats.has(k)) wallMats.set(k, tmat(stuccoSet, Math.max(1, w / 4), Math.max(1, h / 4), color, 0.95, 0.5));
    return wallMats.get(k);
  };
  const roofMats = new Map();
  const roofMat = (color, w) => {
    const k = `${color}|${Math.round(w)}`;
    if (!roofMats.has(k)) roofMats.set(k, tmat(terraSet, Math.max(1.5, w / 3), Math.max(1.5, w / 4), new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55), 0.85, 0.9));
    return roofMats.get(k);
  };

  // Sky dome (follows the camera; drawn first, always at the far plane)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), createSkyMaterial());
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // Ground
  // Town ground stops where the beach starts, so the ocean is never hidden under grass
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 152), mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.1, 49);
  ground.receiveShadow = true;
  scene.add(ground);

  // Sandy Beach (-39 to -27)
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(220, 14), mats.sand);
  beach.rotation.x = -Math.PI / 2;
  beach.position.set(0, -0.04, -33.5);
  beach.receiveShadow = true;
  scene.add(beach);

  // GLSL ocean (z < -38): Gerstner waves, depth colour, shoreline + crest foam, sun glint
  const segs = quality === 'high' ? 160 : quality === 'medium' ? 110 : 64;
  const oceanGeo = new THREE.PlaneGeometry(320, 160, segs, Math.round(segs / 2));
  oceanGeo.rotateX(-Math.PI / 2);
  const ocean = new THREE.Mesh(oceanGeo, createOceanMaterial({ shoreZ: -40.5 }));
  ocean.position.set(0, -0.62, -116);
  ocean.frustumCulled = false;
  scene.add(ocean);

  // Wet sand band where the surf reaches
  const wet = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 2.4),
    new THREE.MeshStandardMaterial({ color: '#b9a477', roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.75 })
  );
  wet.rotation.x = -Math.PI / 2;
  wet.position.set(0, -0.03, -39.4);
  wet.receiveShadow = true;
  scene.add(wet);

  // Waterfront Promenade Boardwalk
  addBox(scene, 0, 0.02, -27.2, 165, 0.14, 3.2, mat('#e7d8ba'));

  // Roads: Cabrillo Blvd (z = -22), State St (z = 14), Cross streets (x = -18, x = 26)
  // Asphalt runs lengthwise along each road (texture v axis follows the road)
  const roadEW = (z, w) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(155, 0.1, w), roadMat(155, w, true));
    m.position.set(0, 0.03, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  const roadNS = (x, w) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 60), roadMat(60, w));
    m.position.set(x, 0.02, 2);
    m.receiveShadow = true;
    scene.add(m);
  };
  roadEW(-22, 8.2);
  roadEW(14, 8.8);
  roadNS(-18, 7.2);
  roadNS(26, 7.2);

  // Road dashed markings & crosswalks (instanced)
  const stripeGeo = new THREE.BoxGeometry(1, 0.02, 1);
  const stripeMat = mat('#f3e8ca', 0.9);
  for (let x = -66; x <= 66; x += 8) {
    inst.add('stripe', stripeGeo, stripeMat, x, 0.09, -22, 0, 0, 0, 3.2, 1, 0.22);
    inst.add('stripe', stripeGeo, stripeMat, x, 0.09, 14, 0, 0, 0, 3.2, 1, 0.22);
  }
  for (let z = -15; z <= 26; z += 7) {
    inst.add('stripe', stripeGeo, stripeMat, -18, 0.08, z, 0, 0, 0, 0.22, 1, 2.8);
    inst.add('stripe', stripeGeo, stripeMat, 26, 0.08, z, 0, 0, 0, 0.22, 1, 2.8);
  }
  // Zebra crosswalks where the cross streets meet Cabrillo and State
  [-18, 26].forEach((x) => {
    [-22, 14].forEach((z) => {
      for (let i = -3; i <= 3; i++) {
        inst.add('stripe', stripeGeo, stripeMat, x + i * 0.95, 0.095, z + (z < 0 ? 5.2 : -5.4), 0, 0, 0, 0.5, 1, 1.6);
      }
    });
  });
  inst.noShadow('stripe');

  // Sidewalk curbs
  const curbMat = tmat(TX.concrete(TS), 0.4, 12, '#ffffff', 0.9, 0.3);
  [-14.1, -21.9, 22.1, 29.9].forEach((x) => {
    addBox(scene, x, 0.12, 2, 0.4, 0.18, 48, curbMat);
  });

  // Planters with flowers along State Street and outside the Psych office (instanced, per-flower colours)
  const planterGeo = new THREE.BoxGeometry(1, 1, 1);
  const planterMat = tmat(stuccoSet, 1, 0.4, '#d9b48c', 0.95, 0.4);
  const flowerGeo = new THREE.IcosahedronGeometry(0.16, 0);
  const flowerMat = new THREE.MeshStandardMaterial({ roughness: 0.6 });
  const leafGeo = new THREE.SphereGeometry(0.42, 7, 5);
  const leafMat = mat('#3f7f55', 0.9);
  const flowerColors = ['#ff6f91', '#ffd166', '#f78c6b', '#c77dff', '#ff9f1c', '#ffffff'];
  const planterSpots = [];
  for (let x = -60; x <= 60; x += 12) if (Math.abs(x - -18) > 5 && Math.abs(x - 26) > 5) planterSpots.push([x + 6, 19.3]);
  planterSpots.push([-38.5, 8.6], [-29.5, 8.6], [-24, -26.2], [36, 6.9], [48, 6.9]);
  let fi = 0;
  planterSpots.forEach(([x, z]) => {
    inst.add('planter', planterGeo, planterMat, x, 0.28, z, 0, 0, 0, 2.2, 0.56, 0.8);
    inst.add('planterLeaf', leafGeo, leafMat, x, 0.62, z, 0, 0, 0, 2.3, 0.55, 0.9);
    for (let i = 0; i < 7; i++) {
      inst.add('flower', flowerGeo, flowerMat, x - 0.9 + i * 0.3, 0.88 + (i % 2) * 0.07, z + ((i * 37) % 5) * 0.08 - 0.16, 0, 0, 0, 1, 1, 1, flowerColors[fi++ % flowerColors.length]);
    }
    colliders.push({ minX: x - 1.3, maxX: x + 1.3, minZ: z - 0.6, maxZ: z + 0.6 });
  });

  // ============================================
  // STEARNS WHARF PIER (x: -8.5..8.5, z: -65..-33)
  // ============================================
  const deck = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.34, 32), tmat(TX.planks(TS), 2.2, 4, '#ffffff', 0.9, 0.8));
  deck.position.set(0, 0.06, -49.5);
  deck.castShadow = deck.receiveShadow = true;
  scene.add(deck);
  // Pier wood pilings (instanced) with a dark wet band at the waterline
  const pileGeo = new THREE.CylinderGeometry(0.22, 0.24, 2.6, 8);
  const wetPileMat = mat('#3c2f24', 0.6);
  for (let x = -7.8; x <= 7.8; x += 3.9) {
    for (let z = -64; z <= -37; z += 4.5) {
      inst.add('pile', pileGeo, mats.woodDark, x, -1.15, z);
      inst.add('pileWet', pileGeo, wetPileMat, x, -0.62, z, 0, 0, 0, 1.06, 0.18, 1.06);
    }
  }
  // Pier side railings & posts (instanced)
  const postGeo = new THREE.BoxGeometry(0.2, 0.9, 0.2);
  for (let z = -64.5; z <= -36; z += 3.2) {
    inst.add('railPost', postGeo, mats.woodDark, -8.3, 0.65, z);
    inst.add('railPost', postGeo, mats.woodDark, 8.3, 0.65, z);
  }
  addBox(scene, -8.3, 1.0, -50.2, 0.18, 0.14, 29, mats.woodDark);
  addBox(scene, 8.3, 1.0, -50.2, 0.18, 0.14, 29, mats.woodDark);
  addBox(scene, 0, 1.0, -65.2, 16.8, 0.14, 0.18, mats.woodDark);

  // Pier Entrance Arch
  addCyl(scene, -6.5, 2.3, -34.5, 0.24, 0.28, 4.6, mats.woodDark);
  addCyl(scene, 6.5, 2.3, -34.5, 0.24, 0.28, 4.6, mats.woodDark);
  addBox(scene, 0, 4.5, -34.5, 13.6, 0.55, 0.4, mat('#1f4354'));
  makeSign('STEARNS WHARF', 0, 4.5, -34.25, 11.5, 0.85, '#1f4354', '#f4c84a');

  // Bait & Tackle Shack + Ice Cream Kiosk on Pier
  addBox(scene, -5.2, 1.65, -42.5, 4.4, 2.9, 4.2, mat('#d9c8a7'), true);
  addBox(scene, -5.2, 3.25, -42.5, 5.0, 0.35, 4.8, mat('#346d87'));
  makeSign('SAL\'S BAIT', -5.2, 2.75, -40.35, 3.6, 0.62, '#214859', '#f6f1e7');

  addBox(scene, 5.2, 1.5, -55.5, 4.0, 2.6, 3.6, mat('#f7ead3'), true);
  addBox(scene, 5.2, 2.95, -55.5, 4.5, 0.35, 4.2, mat('#ef765e'));
  makeSign('PINEAPPLE WHIP', 5.2, 2.5, -53.65, 3.6, 0.55, '#ef765e', '#fff7e0');

  // Vintage lamps: instanced posts + globes, a few real point lights, and soft light pools on the ground.
  // Point lights are expensive on phones, so High gets 4, Medium 2, Low none; the rest glow via emissive + pools.
  const lampPostGeo = new THREE.CylinderGeometry(0.11, 0.16, 3.4, 8);
  const lampArmGeo = new THREE.BoxGeometry(0.5, 0.08, 0.08);
  const bulbGeo = new THREE.SphereGeometry(0.28, 12, 10);
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff6d1', emissive: '#ffdf78', emissiveIntensity: 0.45 });
  const poolTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,214,140,1)');
    gr.addColorStop(1, 'rgba(255,214,140,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const poolMat = new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const poolGeo = new THREE.PlaneGeometry(1, 1);
  poolGeo.rotateX(-Math.PI / 2);
  const lampSpots = [];
  [-6.8, 6.8].forEach((x) => [-39, -49, -59].forEach((z) => lampSpots.push([x, z, 0.23])));
  [-40, -10, 14, 38].forEach((x) => lampSpots.push([x, -26.5, 0]));
  [-46, -30, -6, 10, 40].forEach((x) => lampSpots.push([x, 19.2, 0])); // State Street
  const maxLights = quality === 'high' ? 4 : quality === 'medium' ? 2 : 0;
  const lightOrder = [[-6.8, -49], [6.8, -49], [-10, -26.5], [14, -26.5]];
  lampSpots.forEach(([x, z, y0]) => {
    inst.add('lampPost', lampPostGeo, mats.dark, x, y0 + 1.75, z);
    inst.add('lampBulb', bulbGeo, bulbMat, x, y0 + 3.55, z);
    inst.add('lampPool', poolGeo, poolMat, x, y0 + 0.07, z, 0, 0, 0, 7, 1, 7);
  });
  inst.noShadow('lampBulb');
  inst.noShadow('lampPool');
  lightOrder.slice(0, maxLights).forEach(([x, z]) => {
    const pt = new THREE.PointLight('#ffd880', 0, 16, 1.6);
    pt.position.set(x, z < -33 ? 3.75 : 3.5, z);
    scene.add(pt);
    animated.lampLights.push({ pt, bulbMat });
  });
  const lampState = { bulbMat, poolMat };

  // Benches
  const makeBench = (x, z, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0.15, z);
    g.rotation.y = rotY;
    addBox(g, 0, 0.45, 0, 2.4, 0.14, 0.58, mats.wood);
    addBox(g, 0, 0.82, -0.24, 2.4, 0.32, 0.1, mats.wood);
    addBox(g, -0.9, 0.22, 0, 0.12, 0.45, 0.45, mats.dark);
    addBox(g, 0.9, 0.22, 0, 0.12, 0.45, 0.45, mats.dark);
    scene.add(g);
  };
  makeBench(6.4, -48.0, -Math.PI / 2);
  makeBench(-6.4, -56.0, Math.PI / 2);
  makeBench(-28, -26.8, 0);
  makeBench(15, -26.8, 0);

  // ============================================
  // SPANISH-COLONIAL BUILDINGS & LANDMARKS
  // ============================================
  const windowGeo = new THREE.BoxGeometry(0.85, 1.0, 0.08);
  const frameGeo = new THREE.BoxGeometry(1.05, 1.2, 0.06);
  const sillGeo = new THREE.BoxGeometry(1.15, 0.1, 0.22);
  const makeBuilding = (x, z, w, d, h, wallColor, roofColor = '#be6248', label = null, signBg = '#1e3f4f') => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    occluders.push(addBox(g, 0, h / 2, 0, w, h, d, wallMat(wallColor, w, h)));
    // Darker plinth along the base
    addBox(g, 0, 0.3, 0, w + 0.06, 0.6, d + 0.06, mat(new THREE.Color(wallColor).multiplyScalar(0.78).getStyle(), 0.95));
    colliders.push({
      minX: x - w / 2 - 0.5,
      maxX: x + w / 2 + 0.5,
      minZ: z - d / 2 - 0.5,
      maxZ: z + d / 2 + 0.5
    });

    // Terracotta eave + low hip roof (Spanish Colonial Revival)
    addBox(g, 0, h + 0.12, 0, w + 0.6, 0.24, d + 0.6, mat(new THREE.Color(roofColor).multiplyScalar(0.8).getStyle(), 0.85));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1), roofMat(roofColor, w));
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(w + 0.5, Math.min(2.4, 0.22 * Math.max(w, d)), d + 0.5);
    roof.position.set(0, h + 0.24 + roof.scale.y / 2, 0);
    roof.castShadow = roof.receiveShadow = true;
    g.add(roof);
    occluders.push(roof);

    // Windows: instanced glass that glows warm at night, with cream frames and sills
    for (let yy = 1.4; yy < h - 0.6; yy += 1.8) {
      for (let xx = -w / 2 + 1.3; xx <= w / 2 - 1.2; xx += 2.1) {
        [1, -1].forEach((side) => {
          const zz = z + side * (d / 2 + 0.04);
          inst.add('window', windowGeo, mats.window, x + xx, yy, zz, 0, side > 0 ? 0 : Math.PI, 0);
          inst.add('frame', frameGeo, mats.frame, x + xx, yy, z + side * (d / 2 + 0.02));
          inst.add('sill', sillGeo, mats.frame, x + xx, yy - 0.56, z + side * (d / 2 + 0.1));
        });
      }
    }
    // Door
    addBox(g, 0, 1.05, d / 2 + 0.05, 1.35, 2.1, 0.1, mat('#594032'));

    if (label) {
      makeSign(label, x, h + 0.35, z + d / 2 + 0.34, Math.min(w * 0.72, 6.4), 0.9, signBg, '#f4c84a');
    }
    return g;
  };

  // Iconic PSYCH Office (-34, 3)
  makeBuilding(-34, 3, 12, 9, 5.4, '#f5e7cc', '#c9684d', 'PSYCH', '#1c4454');
  // Green awning on Psych office
  addBox(scene, -34, 2.8, 7.9, 6.4, 0.18, 1.4, mat('#3d8566'));
  addBox(scene, -34, 0.12, 8.2, 8.2, 0.18, 2.4, mats.wood);

  // S.B.P.D. Headquarters (42, 1)
  makeBuilding(42, 1, 14, 10, 6.8, '#ece1c9', '#315778', 'S.B.P.D.', '#1b3552');
  addBox(scene, 42, 2.9, 6.4, 7.0, 0.2, 1.5, mat('#2c527a'));

  // Parked S.B.P.D. Patrol Cruiser outside HQ
  const makePatrolCar = (x, z, rotY = 0) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.rotation.y = rotY;
    addBox(p, 0, 0.65, 0, 2.2, 0.68, 4.4, mat('#1f2f3c'));
    addBox(p, 0, 1.25, -0.1, 1.85, 0.56, 2.1, mat('#f4f2ec'));
    addBox(p, -0.32, 1.62, -0.1, 0.52, 0.14, 0.26, new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#e63946', emissiveIntensity: 0.7 }));
    addBox(p, 0.32, 1.62, -0.1, 0.52, 0.14, 0.26, new THREE.MeshStandardMaterial({ color: '#2b82d9', emissive: '#2b82d9', emissiveIntensity: 0.7 }));
    scene.add(p);
    colliders.push({ minX: x - 1.5, maxX: x + 1.5, minZ: z - 2.4, maxZ: z + 2.4 });
  };
  makePatrolCar(36.5, -7.2, 0.15);

  // Harbor Breeze Cafe (-24, -31.5)
  makeBuilding(-24, -31.8, 9.5, 5.4, 4.2, '#f7ebd5', '#ef765e', 'HARBOR BREEZE CAFE', '#ef765e');
  // Cafe Patio Umbrellas & Tables
  const makeUmbrellaTable = (x, z, color) => {
    addCyl(scene, x, 0.5, z, 0.65, 0.65, 0.08, mat('#f6f1e7'), 12);
    addCyl(scene, x, 1.25, z, 0.05, 0.05, 2.5, mats.dark, 6);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.65, 10), mat(color));
    top.position.set(x, 2.55, z);
    top.castShadow = true;
    scene.add(top);
  };
  makeUmbrellaTable(-26.5, -27.2, '#ef765e');
  makeUmbrellaTable(-21.5, -27.2, '#4fd1be');

  // Background Santa Barbara Downtown Blocks
  const townSpecs = [
    [-54, 4, 11, 8, 6.2, '#f2e0c0', '#c3664c'],
    [-54, -9, 10, 7, 5.2, '#e9d4b0', '#ba6a50'],
    [-5, -9, 10, 7.5, 5.8, '#f0dfc1', '#c1654a'],
    [10, -9, 10, 7.5, 6.5, '#e7d2ae', '#b65b45'],
    [-4, 4, 11, 8, 6.8, '#f4e6cc', '#c86a4e'],
    [11, 4, 10, 8, 5.6, '#e5cfa9', '#b86248'],
    [-46, 25, 12, 8, 6.4, '#efe0c5', '#bf644b'],
    [-28, 25, 11, 8, 5.8, '#e8d3b2', '#c86b50'],
    [0, 25, 13, 8, 7.2, '#f2e4c9', '#ba5d46'],
    [16, 25, 10, 8, 6.0, '#e9d6b6', '#c5674e'],
    [42, 25, 12, 8, 6.5, '#f0e2c8', '#b85c45']
  ];
  townSpecs.forEach(([x, z, w, d, h, wc, rc]) => makeBuilding(x, z, w, d, h, wc, rc));

  // Beach Umbrellas & Surfboards
  [
    [-42, -35.5, '#f4c84a'],
    [-35, -36.0, '#4fd1be'],
    [22, -35.2, '#ef765e'],
    [32, -36.2, '#4699c9']
  ].forEach(([x, z, c]) => {
    addCyl(scene, x, 1.0, z, 0.05, 0.05, 2.2, mat('#f5f0e2'), 6);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.55, 10), mat(c));
    cap.position.set(x, 2.1, z);
    cap.castShadow = true;
    scene.add(cap);
    addBox(scene, x + 1.1, 0.04, z + 0.5, 1.1, 0.04, 1.9, mat('#fff4d6'));
  });

  // Curved swaying palm trees: instanced trunks + alpha-cut frond cards. Crowns sway by rewriting frond matrices.
  const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 4.8, 7, 6);
  {
    // bend the trunk and add ring bumps
    const p = trunkGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 2.4;
      const ring = 1 + 0.06 * Math.sin(y * 9);
      p.setX(i, p.getX(i) * ring + Math.pow(y / 4.8, 2) * 0.55);
      p.setZ(i, p.getZ(i) * ring);
    }
    trunkGeo.computeVertexNormals();
    trunkGeo.translate(0, 2.4, 0);
  }
  const trunkMat = tmat(TX.planks(TS), 1, 3, '#9a7650', 0.95, 1.0);
  const frondGeo = new THREE.PlaneGeometry(0.9, 3.0, 1, 4);
  {
    const p = frondGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = (p.getY(i) + 1.5) / 3.0; // 0 base .. 1 tip
      p.setZ(i, -Math.pow(t, 2) * 1.1); // droop
    }
    frondGeo.translate(0, 1.5, 0);
    frondGeo.rotateX(-Math.PI / 2 + 0.25);
    frondGeo.computeVertexNormals();
  }
  const frondMat = new THREE.MeshStandardMaterial({ map: TX.frond(128).map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 });
  const palmSpots = [];
  for (let x = -58; x <= 58; x += 12) {
    if (Math.abs(x) > 10) palmSpots.push([x, -29.2]);
    palmSpots.push([x, 19.6]);
  }
  const FRONDS = 9;
  const frondIM = new THREE.InstancedMesh(frondGeo, frondMat, palmSpots.length * FRONDS);
  frondIM.castShadow = true;
  frondIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(frondIM);
  const palmData = palmSpots.map(([x, z], i) => {
    const scale = 0.9 + ((i * 7) % 5) * 0.05;
    inst.add('trunk', trunkGeo, trunkMat, x, 0, z, 0, i * 1.7, 0, scale, scale, scale);
    colliders.push({ minX: x - 0.45, maxX: x + 0.45, minZ: z - 0.45, maxZ: z + 0.45 });
    return { x, z, yaw: i * 1.7, top: new THREE.Vector3(x + Math.cos(i * 1.7) * 0.55 * scale, 4.75 * scale, z - Math.sin(i * 1.7) * 0.55 * scale), phase: i * 0.77, scale };
  });
  animated.fronds = { mesh: frondIM, palms: palmData, count: FRONDS };

  // Bobbing Sailboats in Santa Barbara Harbor
  const makeSailboat = (x, z, sailColor) => {
    const b = new THREE.Group();
    b.position.set(x, -0.15, z);
    addBox(b, 0, 0.3, 0, 2.0, 0.7, 5.2, mat('#f7f2e8'));
    addBox(b, 0, 0.55, 0, 2.08, 0.16, 5.28, mat('#245973'));
    addCyl(b, 0, 2.6, 0.2, 0.06, 0.08, 4.5, mat('#d8d0c0'), 6);
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(1.5, 3.4, 3),
      mat(sailColor, 0.7)
    );
    sail.position.set(0, 2.5, -0.35);
    sail.scale.set(0.14, 1, 1);
    b.add(sail);
    scene.add(b);
    animated.boats.push({ mesh: b, baseY: -0.15, phase: Math.random() * Math.PI * 2 });
  };
  makeSailboat(-22, -55, '#f6f1e7');
  makeSailboat(24, -58, '#f4c84a');
  makeSailboat(38, -68, '#ef765e');
  makeSailboat(-40, -64, '#4fd1be');

  // Distant Santa Ynez Mountains (South backdrop)
  const mtnMat = mat('#64828b', 0.98);
  [
    [-80, 95, 55, 34],
    [-25, 102, 68, 44],
    [40, 98, 62, 38],
    [95, 92, 50, 30]
  ].forEach(([x, z, r, h]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
    m.position.set(x, h / 2 - 2, z);
    scene.add(m);
  });

  // Clouds are drawn by the sky shader (two drifting layers), so no cloud meshes here.

  // Circling seagulls: one instanced mesh holds every wing; matrices update each frame.
  const wingGeo = new THREE.BoxGeometry(0.7, 0.05, 0.22);
  wingGeo.translate(0.35, 0, 0);
  const gullCount = 8;
  const wingIM = new THREE.InstancedMesh(wingGeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }), gullCount * 2);
  wingIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  wingIM.frustumCulled = false;
  scene.add(wingIM);
  for (let i = 0; i < gullCount; i++) {
    animated.gulls.push({
      radius: 14 + i * 3.2,
      height: 11 + (i % 3) * 2.5,
      angle: i * 1.1,
      speed: 0.35 + (i % 2) * 0.14,
      pos: new THREE.Vector3()
    });
  }
  animated.gullWings = wingIM;

  // Ambient Traffic Cars on Cabrillo Blvd & State St
  const trafficColors = ['#d96552', '#f0c44d', '#589f86', '#f2ede2'];
  [
    { z: -24.0, dir: 1, x: -50, speed: 8.5, color: trafficColors[0] },
    { z: -20.0, dir: -1, x: 45, speed: 7.5, color: trafficColors[1] },
    { z: 12.2, dir: 1, x: -30, speed: 8.0, color: trafficColors[2] },
    { z: 16.0, dir: -1, x: 52, speed: 9.0, color: trafficColors[3] }
  ].forEach((t) => {
    const cg = new THREE.Group();
    cg.position.set(t.x, 0.05, t.z);
    cg.rotation.y = t.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    addBox(cg, 0, 0.55, 0, 1.9, 0.62, 3.8, mat(t.color, 0.4, 0.3));
    addBox(cg, 0, 1.08, -0.1, 1.6, 0.5, 1.9, mats.glass);
    scene.add(cg);
    animated.traffic.push({ mesh: cg, ...t });
  });

  // ============================================
  // 3D CLUE PROPS + VISION BEACONS + SCENT WISPS
  // ============================================
  cluesData.forEach((clue) => {
    const g = new THREE.Group();
    g.position.set(clue.x, groundAt(clue.x, clue.z) + 0.05, clue.z);
    scene.add(g);

    // Physical clue prop
    let prop;
    if (clue.propType === 'scrape') {
      prop = addBox(g, 0, 0.65, 0, 0.38, 0.18, 0.8, mat('#e6b84c', 0.4, 0.6));
    } else if (clue.propType === 'thread') {
      prop = new THREE.Mesh(new THREE.TorusKnotGeometry(0.18, 0.05, 32, 6), mat('#2d68ff', 0.3));
      prop.position.y = 0.6;
      g.add(prop);
    } else if (clue.propType === 'footprint') {
      prop = addBox(g, 0, 0.04, 0, 0.35, 0.04, 0.72, mat('#203e4f', 0.2));
    } else if (clue.propType === 'paper') {
      prop = addBox(g, 0, 0.12, 0, 0.48, 0.05, 0.62, mat('#fffdf5', 0.9));
    } else if (clue.propType === 'keycard') {
      prop = addBox(g, 0, 0.12, 0, 0.44, 0.06, 0.3, mat('#4fd1be', 0.3, 0.4));
    } else if (clue.propType === 'cup') {
      // a tipped-over smoothie cup with a straw
      prop = addCyl(g, 0, 0.14, 0, 0.12, 0.09, 0.32, mat('#8fe388', 0.5), 10);
      prop.rotation.z = Math.PI / 2;
      addCyl(g, -0.22, 0.17, 0, 0.015, 0.015, 0.22, mat('#f4f2ec'), 5).rotation.z = Math.PI / 2;
    } else if (clue.propType === 'lantern') {
      prop = addCyl(g, 0, 0.2, 0, 0.14, 0.16, 0.32, mats.dark, 8);
      addCyl(g, 0, 0.42, 0, 0.12, 0.12, 0.14, new THREE.MeshStandardMaterial({ color: '#7cff8a', emissive: '#7cff8a', emissiveIntensity: 1.2, transparent: true, opacity: 0.85 }), 8);
    } else if (clue.propType === 'clipboard') {
      prop = addBox(g, 0, 0.1, 0, 0.36, 0.03, 0.5, mat('#8a6240', 0.8));
      addBox(g, 0, 0.12, 0.02, 0.3, 0.01, 0.4, mat('#fffdf5', 0.9));
    } else {
      prop = addBox(g, 0, 0.18, 0, 0.46, 0.08, 0.62, mat('#8a6240', 0.8));
    }

    // Glowing ring + floating diamond beacon (amplified in Shawn's Vision!)
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#f4c84a',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.64, 24), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    g.add(ring);

    const beamMat = new THREE.MeshBasicMaterial({
      color: '#f4c84a',
      transparent: true,
      opacity: 0.0
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.45, 7.5, 12, 1, true), beamMat);
    beam.position.y = 3.8;
    g.add(beam);

    // Gus Super Sniffer Scent Wisps (for scented clues)
    const wisps = [];
    if (clue.scent) {
      for (let i = 0; i < 6; i++) {
        const wMat = new THREE.MeshBasicMaterial({ color: '#4fd1be', transparent: true, opacity: 0 });
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), wMat);
        w.position.set((Math.random() - 0.5) * 0.9, 0.5 + i * 0.45, (Math.random() - 0.5) * 0.9);
        g.add(w);
        wisps.push({ mesh: w, mat: wMat, phase: i * 0.9 });
      }
      animated.scentParticles.push(...wisps);
    }

    animated.clueProps.set(clue.id, { group: g, ring, ringMat, beam, beamMat, wisps, found: false });
  });

  // ============================================
  // 5 HIDDEN GOLDEN PINEAPPLES (Collectibles!)
  // ============================================
  pineapplesData.forEach((p) => {
    const g = new THREE.Group();
    const baseY = groundAt(p.x, p.z) + 0.45;
    g.position.set(p.x, baseY, p.z);
    scene.add(g);

    const body = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.36, 0),
      new THREE.MeshStandardMaterial({ color: '#f5be36', roughness: 0.35, metalness: 0.35, emissive: '#a87100', emissiveIntensity: 0.25 })
    );
    body.scale.set(0.85, 1.25, 0.85);
    body.castShadow = true;
    g.add(body);

    const leafMat = mat('#2e8f57', 0.7);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.48, 5), leafMat);
      leaf.position.set(Math.cos(a) * 0.08, 0.55, Math.sin(a) * 0.08);
      leaf.rotation.z = Math.cos(a) * 0.45;
      leaf.rotation.x = Math.sin(a) * 0.45;
      g.add(leaf);
    }

    animated.pineappleProps.set(p.id, { group: g, baseY, collected: false });
  });

  // Phase 5 districts: West Beach, Marina, Lighthouse hill, State Street storefronts, S.B.P.D. plaza
  const districts = buildDistricts({ scene, addBox, addCyl, mat, mats, tmat, TX, TS, inst, colliders, occluders, makeSign, quality });

  // Build every instanced batch now that all props are placed
  const instanced = inst.build();

  // Collision: world bounds + ocean edge + spatial grid of building/prop boxes
  const gridHit = createCollisionGrid(colliders, 8);
  const isBlocked = (x, z, radius = 0.65) => {
    if (x < -96 || x > 100 || z < -64.5 || z > 30) return true;
    // Ocean boundary (allow walking/driving onto Stearns Wharf pier x in [-7.8, 7.8] and the marina docks)
    if (z < -38.5 && (x < -7.7 || x > 7.7) && !onDock(x, z)) return true;
    return gridHit(x, z, radius);
  };

  // Night lighting hook (called by the atmosphere every frame)
  const setLighting = ({ lamps, windows }) => {
    lampState.bulbMat.emissiveIntensity = 0.45 + lamps * 1.1;
    lampState.poolMat.opacity = Math.min(0.75, lamps * 0.38);
    animated.lampLights.forEach((l) => (l.pt.intensity = lamps * 1.6));
    mats.window.emissiveIntensity = windows * 0.95;
    signMats.forEach((m) => (m.emissiveIntensity = 0.25 + lamps * 0.3));
    districts.setNight(lamps);
  };

  // Ground height under a point: wharf and marina deck planks, the lighthouse hill, else 0
  const heightAt = groundAt;

  // Scratch objects for per-frame instance updates
  const _m = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _s = new THREE.Vector3();
  const _p = new THREE.Vector3();

  // Per-frame environment animation
  const updateWorld = (dt, elapsed, visionActive, snifferActive) => {
    districts.animate(dt, elapsed);
    // Palm sway: rewrite each frond's matrix around its crown
    const F = animated.fronds;
    let k = 0;
    for (const p of F.palms) {
      const swayX = Math.cos(elapsed * 1.1 + p.phase) * 0.05;
      const swayZ = Math.sin(elapsed * 1.4 + p.phase) * 0.07;
      for (let i = 0; i < F.count; i++) {
        const a = (i / F.count) * Math.PI * 2 + p.yaw;
        const flutter = Math.sin(elapsed * 2.3 + p.phase + i) * 0.05;
        _e.set(swayX + flutter, a, swayZ, 'YXZ');
        _q.setFromEuler(_e);
        _s.setScalar(p.scale);
        _m.compose(p.top, _q, _s);
        F.mesh.setMatrixAt(k++, _m);
      }
    }
    F.mesh.instanceMatrix.needsUpdate = true;

    // Sailboats bob
    for (const b of animated.boats) {
      b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.5 + b.phase) * 0.18;
      b.mesh.rotation.z = Math.sin(elapsed * 1.2 + b.phase) * 0.06;
    }

    // Seagulls circle & flap (two wing instances per gull)
    animated.gulls.forEach((g, i) => {
      g.angle += g.speed * dt;
      g.pos.set(Math.cos(g.angle) * g.radius, g.height + Math.sin(elapsed * 2 + g.angle) * 0.6, -50 + Math.sin(g.angle) * g.radius * 0.75);
      const flap = Math.sin(elapsed * 8 + g.angle * 3) * 0.45;
      _s.setScalar(1);
      _e.set(0, -g.angle, flap, 'YXZ');
      _m.compose(g.pos, _q.setFromEuler(_e), _s);
      animated.gullWings.setMatrixAt(i * 2, _m);
      _e.set(0, -g.angle + Math.PI, flap, 'YXZ');
      _m.compose(g.pos, _q.setFromEuler(_e), _s);
      animated.gullWings.setMatrixAt(i * 2 + 1, _m);
    });
    animated.gullWings.instanceMatrix.needsUpdate = true;

    // Ambient Traffic
    for (const t of animated.traffic) {
      t.mesh.position.x += t.dir * t.speed * dt;
      if (t.dir > 0 && t.mesh.position.x > 74) t.mesh.position.x = -74;
      if (t.dir < 0 && t.mesh.position.x < -74) t.mesh.position.x = 74;
    }

    // Clue beacons & Gus scent wisps
    animated.clueProps.forEach((entry) => {
      if (entry.found) {
        entry.ringMat.opacity = 0.18;
        entry.ringMat.color.set('#4fd1be');
        entry.beamMat.opacity = 0;
      } else {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
        entry.ring.scale.setScalar(0.92 + pulse * 0.22);
        entry.ringMat.opacity = visionActive ? 0.95 : 0.45 + pulse * 0.3;
        entry.beamMat.opacity = visionActive ? 0.28 + pulse * 0.2 : 0.0;
      }
      entry.wisps.forEach((w) => {
        if (snifferActive && !entry.found) {
          w.mat.opacity = 0.65;
          w.mesh.position.y = 0.5 + ((elapsed * 1.1 + w.phase) % 2.8);
        } else {
          w.mat.opacity = 0;
        }
      });
    });

    // Golden Pineapples spin & float
    animated.pineappleProps.forEach((p) => {
      if (p.collected) {
        p.group.visible = false;
      } else {
        p.group.visible = true;
        p.group.rotation.y += dt * 1.9;
        p.group.position.y = p.baseY + Math.sin(elapsed * 3.0) * 0.14;
      }
    });
  };

  return { isBlocked, heightAt, updateWorld, animated, sky, ocean, setLighting, instanced, occluders, landmarks: districts.landmarks, colliderCount: colliders.length };
}
