// Districts added in phase 5: West Beach (lifeguard tower, volleyball), the Marina (docks, slips, moored
// boats, breakwater, harbor office), the Lighthouse overlook hill, State Street storefronts and the S.B.P.D.
// front plaza. Built with the world's own helpers so it shares materials, instancing and collision.
import * as THREE from 'three';

// Lighthouse hill: a smooth cosine mound east of town.
export const HILL = { x: 88, z: 2, r: 14, h: 5.2 };
// Marina dock planks sit just above the water; these rectangles are walkable over the ocean.
const DOCK_Y = 0.22;
export const DOCKS = [
  { minX: -92, maxX: -64, minZ: -44.2, maxZ: -41.8 }, // main dock
  { minX: -67.6, maxX: -65.6, minZ: -42, maxZ: -38.4 }, // gangway from the sand
  ...[-88, -80, -72].map((x) => ({ minX: x - 0.65, maxX: x + 0.65, minZ: -53, maxZ: -44 })) // finger slips
];

export function hillHeight(x, z) {
  const r = Math.hypot(x - HILL.x, z - HILL.z);
  return r >= HILL.r ? 0 : HILL.h * (0.5 + 0.5 * Math.cos((Math.PI * r) / HILL.r));
}

export function onDock(x, z) {
  return DOCKS.some((d) => x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ);
}

export function buildDistricts(ctx) {
  const { scene, mat, mats, tmat, TX, TS, inst, colliders, occluders, makeSign, quality } = ctx;
  // District props only cast shadows on High: on phones each shadow caster is one more draw call
  const shadows = quality === 'high';
  const addBox = (...a) => {
    const m = ctx.addBox(...a);
    m.castShadow = shadows;
    return m;
  };
  const addCyl = (...a) => {
    const m = ctx.addCyl(...a);
    m.castShadow = shadows;
    return m;
  };
  const animated = { boats: [], beam: null, beamMat: null, lamp: null, flag: null };
  const night = { value: 0 };

  // ---------- WEST BEACH ----------
  // Lifeguard tower on stilts with a ramp, painted cabin and a sign
  const tower = new THREE.Group();
  tower.position.set(-52, 0, -35.2);
  scene.add(tower);
  const white = mat('#f3efe4', 0.8);
  [[-0.9, -0.8], [0.9, -0.8], [-0.9, 0.8], [0.9, 0.8]].forEach(([x, z]) => addCyl(tower, x, 0.9, z, 0.09, 0.11, 1.8, white, 6));
  addBox(tower, 0, 1.85, 0, 2.6, 0.14, 2.4, mats.wood);
  addBox(tower, 0, 2.75, -0.2, 2.2, 1.7, 1.8, mat('#58b7c7', 0.7));
  addBox(tower, 0, 2.95, 0.72, 1.8, 0.7, 0.04, mats.glass);
  addBox(tower, 0, 3.7, -0.1, 2.7, 0.14, 2.3, mat('#d9483b', 0.7));
  const ramp = addBox(tower, 0, 0.95, 2.2, 1.0, 0.1, 2.9, mats.wood);
  ramp.rotation.x = 0.62;
  makeSign('LIFEGUARD', -52, 3.25, -34.2, 1.9, 0.42, '#d9483b', '#ffffff');
  colliders.push({ minX: -53.6, maxX: -50.4, minZ: -36.8, maxZ: -33.6 });

  // Volleyball court: posts, net and a rope boundary
  addCyl(scene, -61.5, 1.2, -31.5, 0.06, 0.06, 2.4, white, 6);
  addCyl(scene, -55.5, 1.2, -31.5, 0.06, 0.06, 2.4, white, 6);
  const net = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 0.9),
    new THREE.MeshStandardMaterial({ color: '#f6f1e7', transparent: true, opacity: 0.55, side: THREE.DoubleSide, roughness: 1 })
  );
  net.position.set(-58.5, 2.0, -31.5);
  scene.add(net);
  [[-58.5, -28.6, 9, 0.04], [-58.5, -34.4, 9, 0.04], [-63, -31.5, 0.04, 5.8], [-54, -31.5, 0.04, 5.8]].forEach(([x, z, w, d]) =>
    addBox(scene, x, 0.02, z, w, 0.02, d, mat('#2b7bb9'))
  );
  // Fire ring and towels
  addCyl(scene, -46, 0.12, -31.2, 0.9, 1.0, 0.24, mat('#7d7468', 0.95), 12);
  [['#ef765e', -44.2, -36.6], ['#4fd1be', -47.4, -37.1]].forEach(([c, x, z]) => addBox(scene, x, 0.02, z, 1.0, 0.02, 1.9, mat(c)));

  // ---------- MARINA ----------
  const dockMat = tmat(TX.planks(TS), 2, 6, '#ffffff', 0.9, 0.7);
  DOCKS.forEach((d) => {
    const w = d.maxX - d.minX;
    const l = d.maxZ - d.minZ;
    addBox(scene, (d.minX + d.maxX) / 2, DOCK_Y - 0.07, (d.minZ + d.maxZ) / 2, w, 0.14, l, dockMat);
  });
  // Pilings along the docks (instanced)
  const pileGeo = new THREE.CylinderGeometry(0.16, 0.18, 2.4, 6);
  const pileMat = mat('#5e4a37', 0.95);
  for (let x = -91; x <= -65; x += 3.25) {
    inst.add('marinaPile', pileGeo, pileMat, x, -0.6, -41.6);
    inst.add('marinaPile', pileGeo, pileMat, x, -0.6, -44.4);
  }
  [-88, -80, -72].forEach((x) => {
    for (let z = -46; z >= -53; z -= 3.5) {
      inst.add('marinaPile', pileGeo, pileMat, x - 0.8, -0.6, z);
      inst.add('marinaPile', pileGeo, pileMat, x + 0.8, -0.6, z);
    }
  });
  // Moored boats in the slips: hull, cabin, mast; they bob gently
  const hullColors = ['#f3efe4', '#2b7bb9', '#f4c84a', '#ef765e', '#e8e2d2', '#4fd1be'];
  [-91, -84, -76, -68].forEach((x, i) => {
    [-48.6].forEach((z) => {
      const b = new THREE.Group();
      b.position.set(x + (i % 2 ? 0.2 : -0.2), -0.18, z);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 5.6), mat(hullColors[i % hullColors.length], 0.6));
      hull.castShadow = true;
      b.add(hull);
      const bow = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.6, 4), hull.material);
      bow.rotation.set(-Math.PI / 2, Math.PI / 4, 0);
      bow.scale.set(1, 1, 0.55);
      bow.position.set(0, 0, -3.5);
      b.add(bow);
      addBox(b, 0, 0.75, 0.6, 1.5, 0.7, 2.0, white);
      addCyl(b, 0, 3.0, -0.6, 0.05, 0.06, 5.0, white, 6);
      scene.add(b);
      animated.boats.push({ mesh: b, phase: i * 1.7 });
    });
  });
  // Breakwater: a line of boulders protecting the slips (instanced)
  const rockGeo = new THREE.DodecahedronGeometry(1.2, 0);
  const rockMat = mat('#8a8377', 0.98);
  for (let x = -100; x <= -62; x += 1.9) {
    const s = 0.8 + ((x * 7.3) % 1 + 1) % 1 * 0.6;
    inst.add('breakwater', rockGeo, rockMat, x, -0.2, -58 + Math.sin(x) * 0.6, x * 0.7, x * 1.3, 0, s, s * 0.8, s);
  }
  // Harbor office shack on the sand
  addBox(scene, -80, 1.2, -35.4, 4.2, 2.4, 3.2, mat('#e8dcc4'), true);
  addBox(scene, -80, 2.55, -35.4, 4.8, 0.2, 3.8, mat('#2c527a'));
  makeSign('HARBOR OFFICE', -80, 1.9, -33.75, 3.4, 0.5, '#2c527a', '#f4cf58');
  makeSign('MARINA · SLIPS A–C', -66.6, 1.4, -38.2, 2.6, 0.42, '#1e3f4f', '#f4cf58');
  addCyl(scene, -66.6, 0.6, -38.25, 0.05, 0.05, 1.2, mats.dark, 6);

  // ---------- LIGHTHOUSE OVERLOOK HILL ----------
  const seg = quality === 'low' ? 28 : 48;
  const hillGeo = new THREE.RingGeometry(0.01, HILL.r, seg, Math.round(seg / 3));
  hillGeo.rotateX(-Math.PI / 2);
  const pos = hillGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + HILL.x;
    const z = pos.getZ(i) + HILL.z;
    pos.setY(i, hillHeight(x, z) - 0.06);
  }
  hillGeo.computeVertexNormals();
  const hill = new THREE.Mesh(hillGeo, tmat(TX.grass(TS), 7, 7, '#ffffff', 0.95, 0.4));
  hill.position.set(HILL.x, 0, HILL.z);
  hill.receiveShadow = true;
  scene.add(hill);

  // Stone steps up the west slope
  const stepGeo = new THREE.BoxGeometry(1.6, 0.18, 0.8);
  const stepMat = tmat(TX.concrete(TS), 1, 1, '#d8d1c2', 0.95, 0.4);
  for (let t = 0; t <= 1.001; t += 1 / 14) {
    const x = 74.5 + t * 10.5;
    const z = 6 - t * 3.5;
    inst.add('hillStep', stepGeo, stepMat, x, hillHeight(x, z) + 0.02, z, 0, Math.atan2(10.5, -3.5) + Math.PI / 2, 0);
  }

  // Lighthouse: white tower, red band, black gallery, glowing lantern and a slow sweeping beam
  const lh = new THREE.Group();
  lh.position.set(HILL.x, HILL.h - 0.05, HILL.z);
  scene.add(lh);
  addCyl(lh, 0, 0.35, 0, 2.0, 2.1, 0.7, stepMat, 12);
  const towerMesh = addCyl(lh, 0, 4.6, 0, 0.95, 1.35, 8.2, mat('#f6f2e8', 0.7), 16);
  occluders.push(towerMesh);
  addCyl(lh, 0, 6.2, 0, 1.06, 1.1, 0.7, mat('#c4473a', 0.7), 16);
  addCyl(lh, 0, 8.85, 0, 1.4, 1.4, 0.16, mats.dark, 16);
  const lampMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffe08a', emissiveIntensity: 0.4, roughness: 0.3 });
  const lamp = addCyl(lh, 0, 9.5, 0, 0.7, 0.7, 1.1, lampMat, 12);
  lamp.castShadow = false;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 12), mats.dark);
  cap.position.set(0, 10.5, 0);
  lh.add(cap);
  // Beam: two long soft cones pointing opposite ways, additive, only visible after dusk
  // Soft beam: brightest at the lamp, fading to nothing along its length
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#fff1b8') } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; void main(){ float a = uOpacity * pow(vUv.y, 2.2); gl_FragColor = vec4(uColor * a, a); }',
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });
  const beam = new THREE.Group();
  beam.position.set(0, 9.5, 0);
  [1, -1].forEach((s) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(2.2, 26, 16, 1, true), beamMat);
    c.rotation.z = (s * Math.PI) / 2;
    c.position.x = s * 13;
    beam.add(c);
  });
  lh.add(beam);
  animated.beam = beam;
  animated.beamMat = beamMat;
  animated.lamp = lampMat;
  colliders.push({ minX: HILL.x - 2.4, maxX: HILL.x + 2.4, minZ: HILL.z - 2.4, maxZ: HILL.z + 2.4 });

  // Overlook deck on the ocean side: railing, benches and a coin telescope
  const deckZ = HILL.z - 9.2;
  const postGeo = new THREE.BoxGeometry(0.1, 1.0, 0.1);
  for (let x = HILL.x - 4; x <= HILL.x + 4.01; x += 1) {
    inst.add('overlookPost', postGeo, mats.dark, x, hillHeight(x, deckZ) + 0.5, deckZ);
  }
  addBox(scene, HILL.x, hillHeight(HILL.x, deckZ) + 1.0, deckZ, 8.2, 0.08, 0.08, mats.dark);
  colliders.push({ minX: HILL.x - 4.2, maxX: HILL.x + 4.2, minZ: deckZ - 0.3, maxZ: deckZ + 0.3 });
  [HILL.x - 2.5, HILL.x + 2.5].forEach((x) => {
    const y = hillHeight(x, deckZ + 1.6);
    addBox(scene, x, y + 0.45, deckZ + 1.6, 1.8, 0.1, 0.5, mats.wood);
    addBox(scene, x, y + 0.22, deckZ + 1.6, 0.1, 0.45, 0.4, mats.dark);
  });
  const ty = hillHeight(HILL.x, deckZ + 1.0);
  addCyl(scene, HILL.x, ty + 0.55, deckZ + 1.0, 0.06, 0.08, 1.1, mats.dark, 6);
  const scope = addCyl(scene, HILL.x, ty + 1.15, deckZ + 0.9, 0.12, 0.09, 0.6, mat('#3d8566', 0.5), 8);
  scope.rotation.x = Math.PI / 2 + 0.2;
  makeSign('LIGHTHOUSE OVERLOOK', 74, 1.3, 9.4, 3.4, 0.6, '#1e3f4f', '#f4cf58', -0.4);
  addCyl(scene, 74, 0.55, 9.35, 0.05, 0.05, 1.1, mats.dark, 6);

  // ---------- STATE STREET STOREFRONTS ----------
  // Awnings and shop signs on the faces that look onto State Street (z = 14)
  const shops = [
    { x: -54, z: 8.05, name: 'MISSION MUSIC', c: '#c4473a', rot: 0 },
    { x: -4, z: 8.05, name: 'RIVIERA BOOKS', c: '#3d8566', rot: 0 },
    { x: 11, z: 8.05, name: 'STATE ST SURF CO.', c: '#2b7bb9', rot: 0 },
    { x: -28, z: 20.95, name: 'ART & FRAMES', c: '#7a5aa6', rot: Math.PI },
    { x: 0, z: 20.95, name: 'JUICE PARLOR', c: '#ef8a3a', rot: Math.PI },
    { x: 16, z: 20.95, name: 'TACO STAND', c: '#d9483b', rot: Math.PI }
  ];
  shops.forEach((s) => {
    const dir = s.rot ? -1 : 1;
    const aw = addBox(scene, s.x, 2.75, s.z + dir * 0.7, 5.2, 0.12, 1.4, mat(s.c, 0.8));
    aw.rotation.x = dir * 0.22;
    makeSign(s.name, s.x, 3.55, s.z + dir * 0.06, 4.6, 0.6, '#1c2a33', '#f6f1e7', s.rot);
    // Shop door + window
    addBox(scene, s.x - 1.2, 1.05, s.z + dir * 0.03, 1.2, 2.1, 0.06, mat('#4a3a2e'));
    addBox(scene, s.x + 1.0, 1.3, s.z + dir * 0.03, 2.2, 1.4, 0.06, mats.glass);
  });
  // A-frame signs and bike racks on the State Street sidewalk
  [[-50, 9.2], [-1, 9.2], [14, 9.2]].forEach(([x, z]) => {
    const a = addBox(scene, x, 0.4, z, 0.6, 0.8, 0.06, mat('#3d4a3f', 0.7));
    a.rotation.x = 0.18;
  });
  [[-8, 9.0], [18, 9.0]].forEach(([x, z]) => {
    for (let i = 0; i < 4; i++) addBox(scene, x + i * 0.5, 0.4, z, 0.04, 0.8, 0.6, mat('#b8c0c6', 0.4, 0.6));
  });

  // ---------- S.B.P.D. FRONT PLAZA ----------
  const plazaMat = tmat(TX.concrete(TS), 4, 1, '#e4ddcf', 0.92, 0.3);
  addBox(scene, 42, 0.02, 7.8, 16, 0.06, 3.6, plazaMat);
  // Flagpole with a waving flag (generic blue/gold city flag, no real insignia)
  addCyl(scene, 33.6, 3.2, 8.4, 0.06, 0.08, 6.4, mat('#cfd4d8', 0.4, 0.6), 8);
  const flagGeo = new THREE.PlaneGeometry(1.6, 1.0, 8, 1);
  const flagMat = new THREE.MeshStandardMaterial({ color: '#2c527a', side: THREE.DoubleSide, roughness: 0.8 });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(34.45, 5.8, 8.4);
  scene.add(flag);
  addBox(scene, 34.45, 5.8, 8.41, 1.6, 0.18, 0.005, mat('#f4c84a'));
  animated.flag = { mesh: flag, base: Float32Array.from(flagGeo.attributes.position.array) };
  colliders.push({ minX: 33.3, maxX: 33.9, minZ: 8.1, maxZ: 8.7 });

  // Landmark list for the map
  const landmarks = [
    { label: 'WEST BEACH', x: -52, z: -33, color: '#f4c84a' },
    { label: 'MARINA', x: -78, z: -47, color: '#f6f1e7' },
    { label: 'LIGHTHOUSE', x: HILL.x, z: HILL.z, color: '#f6f1e7' },
    { label: 'STATE ST', x: -20, z: 14, color: '#f6f1e7' }
  ];

  const animate = (dt, t) => {
    for (const b of animated.boats) {
      b.mesh.position.y = -0.18 + Math.sin(t * 1.3 + b.phase) * 0.1;
      b.mesh.rotation.z = Math.sin(t * 1.1 + b.phase) * 0.04;
    }
    animated.beam.rotation.y = t * 0.5;
    animated.beamMat.uniforms.uOpacity.value = Math.min(1, night.value) * 0.5;
    animated.lamp.emissiveIntensity = 0.4 + night.value * 2.2;
    // Flag ripple: offset each vertex along z by a travelling wave that grows toward the free edge
    const f = animated.flag;
    const p = f.mesh.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = f.base[i * 3];
      const k = (x + 0.8) / 1.6;
      p.setZ(i, Math.sin(t * 4 - x * 3.2) * 0.12 * k);
    }
    p.needsUpdate = true;
  };

  const setNight = (v) => (night.value = v);

  return { animate, setNight, landmarks };
}
