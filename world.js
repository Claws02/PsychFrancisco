import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mat = (color, roughness = 0.88, metalness = 0.04) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function buildSantaBarbaraWorld(scene, cluesData, pineapplesData) {
  const colliders = []; // { minX, maxX, minZ, maxZ }
  const animated = {
    palms: [],
    boats: [],
    clouds: [],
    gulls: [],
    traffic: [],
    lampLights: [],
    clueProps: new Map(),
    pineappleProps: new Map(),
    scentParticles: []
  };

  const addBox = (parent, x, y, z, w, h, d, material, collide = false) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    if (collide) {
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
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    scene.add(m);
    return m;
  };

  const mats = {
    grass: mat('#88b490', 0.95),
    road: mat('#445158', 0.9),
    sidewalk: mat('#dcd0b4', 0.92),
    sand: mat('#e0cb9d', 0.96),
    wood: mat('#9b734e', 0.88),
    woodDark: mat('#6c4f35', 0.9),
    glass: new THREE.MeshStandardMaterial({ color: '#78b4be', roughness: 0.18, metalness: 0.45 }),
    terracotta: mat('#bd6249', 0.85),
    dark: mat('#22333d', 0.85),
    yellow: mat('#f4c84a', 0.5)
  };

  // Ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 220), mats.grass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.1, 15);
  ground.receiveShadow = true;
  scene.add(ground);

  // Sandy Beach (-39 to -27)
  const beach = new THREE.Mesh(new THREE.PlaneGeometry(220, 14), mats.sand);
  beach.rotation.x = -Math.PI / 2;
  beach.position.set(0, -0.04, -33.5);
  beach.receiveShadow = true;
  scene.add(beach);

  // Animated Ocean Plane (z < -38)
  const oceanGeo = new THREE.PlaneGeometry(260, 110, 48, 22);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
  for (let i = 0; i < oceanBaseY.length; i++) oceanBaseY[i] = oceanGeo.attributes.position.getY(i);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: '#2d8ea3',
    roughness: 0.22,
    metalness: 0.25,
    flatShading: true
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.set(0, -0.45, -92);
  ocean.receiveShadow = true;
  scene.add(ocean);

  // Shoreline Foam Strip
  const foam = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 1.8),
    new THREE.MeshBasicMaterial({ color: '#e6f5f5', transparent: true, opacity: 0.55 })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.set(0, -0.02, -39.2);
  scene.add(foam);

  // Waterfront Promenade Boardwalk
  addBox(scene, 0, 0.02, -27.2, 165, 0.14, 3.2, mat('#e7d8ba'));

  // Roads: Cabrillo Blvd (z = -22), State St (z = 14), Cross streets (x = -18, x = 26)
  addBox(scene, 0, 0.03, -22, 155, 0.1, 8.2, mats.road);
  addBox(scene, 0, 0.03, 14, 155, 0.1, 8.8, mats.road);
  addBox(scene, -18, 0.02, 2, 7.2, 0.1, 60, mats.road);
  addBox(scene, 26, 0.02, 2, 7.2, 0.1, 60, mats.road);

  // Road dashed markings & crosswalks
  const stripeMat = mat('#f3e8ca', 0.9);
  for (let x = -66; x <= 66; x += 8) {
    addBox(scene, x, 0.09, -22, 3.2, 0.02, 0.22, stripeMat);
    addBox(scene, x, 0.09, 14, 3.2, 0.02, 0.22, stripeMat);
  }
  for (let z = -15; z <= 26; z += 7) {
    addBox(scene, -18, 0.08, z, 0.22, 0.02, 2.8, stripeMat);
    addBox(scene, 26, 0.08, z, 0.22, 0.02, 2.8, stripeMat);
  }

  // Sidewalk curbs
  [-14.1, -21.9, 22.1, 29.9].forEach((x) => {
    addBox(scene, x, 0.12, 2, 0.4, 0.18, 48, mats.sidewalk);
  });

  // ============================================
  // STEARNS WHARF PIER (x: -8.5..8.5, z: -65..-33)
  // ============================================
  addBox(scene, 0, 0.06, -49.5, 17.4, 0.34, 32, mats.wood);
  // Pier wood pilings
  for (let x = -7.8; x <= 7.8; x += 3.9) {
    for (let z = -64; z <= -37; z += 4.5) {
      addCyl(scene, x, -1.15, z, 0.22, 0.24, 2.6, mats.woodDark, 8);
    }
  }
  // Pier side railings & posts
  for (let z = -64.5; z <= -36; z += 3.2) {
    addBox(scene, -8.3, 0.65, z, 0.2, 0.9, 0.2, mats.woodDark);
    addBox(scene, 8.3, 0.65, z, 0.2, 0.9, 0.2, mats.woodDark);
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

  // Vintage Pier Lamps
  const makeLamp = (x, z) => {
    addCyl(scene, x, 1.75, z, 0.11, 0.16, 3.4, mats.dark, 8);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#fff6d1',
      emissive: '#ffdf78',
      emissiveIntensity: 0.5
    });
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), bulbMat);
    globe.position.set(x, 3.55, z);
    scene.add(globe);
    const pt = new THREE.PointLight('#ffd880', 0, 15, 1.6);
    pt.position.set(x, 3.5, z);
    scene.add(pt);
    animated.lampLights.push({ pt, bulbMat });
  };
  [-6.8, 6.8].forEach((x) => {
    [-39, -49, -59].forEach((z) => makeLamp(x, z));
  });
  [-40, -10, 14, 38].forEach((x) => makeLamp(x, -26.5));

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
  const makeBuilding = (x, z, w, d, h, wallColor, roofColor = '#be6248', label = null, signBg = '#1e3f4f') => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    addBox(g, 0, h / 2, 0, w, h, d, mat(wallColor));
    colliders.push({
      minX: x - w / 2 - 0.5,
      maxX: x + w / 2 + 0.5,
      minZ: z - d / 2 - 0.5,
      maxZ: z + d / 2 + 0.5
    });

    // Terracotta roof overhang
    addBox(g, 0, h + 0.2, 0, w + 0.55, 0.38, d + 0.55, mat(roofColor));
    addBox(g, 0, h + 0.52, 0, w - 0.4, 0.32, d - 0.4, mat(roofColor));

    // Windows
    for (let yy = 1.4; yy < h - 0.6; yy += 1.8) {
      for (let xx = -w / 2 + 1.3; xx <= w / 2 - 1.2; xx += 2.1) {
        addBox(g, xx, yy, d / 2 + 0.04, 0.85, 1.0, 0.08, mats.glass);
        addBox(g, xx, yy, -d / 2 - 0.04, 0.85, 1.0, 0.08, mats.glass);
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

  // Curved Swaying Palm Trees
  const makePalm = (x, z) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);

    const trunkMat = mat('#876342', 0.92);
    const frondMat = mat('#3c825d', 0.85);
    const lean = (Math.random() - 0.5) * 0.22;

    for (let i = 0; i < 4; i++) {
      const seg = addCyl(g, lean * i * 0.45, 0.65 + i * 1.15, 0, 0.28 - i * 0.03, 0.34 - i * 0.03, 1.25, trunkMat, 7);
      seg.rotation.z = -lean * 0.35;
    }

    const crown = new THREE.Group();
    crown.position.set(lean * 1.6, 4.7, 0);
    g.add(crown);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 2.7), frondMat);
      frond.position.set(Math.cos(a) * 1.15, 0.05, Math.sin(a) * 1.15);
      frond.rotation.y = -a + Math.PI / 2;
      frond.rotation.x = 0.28;
      frond.castShadow = true;
      crown.add(frond);
    }
    animated.palms.push({ crown, phase: Math.random() * Math.PI * 2 });
  };

  for (let x = -58; x <= 58; x += 12) {
    if (Math.abs(x) > 10) makePalm(x, -29.2);
    makePalm(x, 19.6);
  }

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

  // Fluffy Drifting Clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95 });
  for (let i = 0; i < 10; i++) {
    const cg = new THREE.Group();
    const cx = -90 + i * 20;
    const cy = 26 + (i % 3) * 4;
    const cz = -55 + (i % 4) * 28;
    cg.position.set(cx, cy, cz);
    for (let j = 0; j < 3; j++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + (j === 1 ? 1.1 : 0), 8, 6), cloudMat);
      puff.position.set((j - 1) * 2.5, j === 1 ? 0.6 : 0, 0);
      puff.scale.set(1.3, 0.7, 0.9);
      cg.add(puff);
    }
    scene.add(cg);
    animated.clouds.push({ mesh: cg, speed: 0.8 + (i % 3) * 0.35 });
  }

  // Circling Seagulls above the Pier
  const gullMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.22), gullMat);
    wL.position.x = -0.35;
    const wR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.22), gullMat);
    wR.position.x = 0.35;
    g.add(wL, wR);
    scene.add(g);
    animated.gulls.push({
      mesh: g,
      wL,
      wR,
      radius: 14 + i * 3.5,
      height: 11 + (i % 3) * 2.5,
      angle: i * 1.1,
      speed: 0.35 + (i % 2) * 0.14
    });
  }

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
    g.position.set(clue.x, clue.z < -33 && Math.abs(clue.x) < 9 ? 0.25 : 0.08, clue.z);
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
    const baseY = p.z < -33 && Math.abs(p.x) < 9 ? 0.55 : 0.45;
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

  // Collision check helper
  const isBlocked = (x, z, radius = 0.65) => {
    // World bounds
    if (x < -68 || x > 68 || z < -64.5 || z > 30) return true;
    // Ocean boundary (allow walking/driving onto Stearns Wharf pier x in [-7.8, 7.8])
    if (z < -38.5 && (x < -7.7 || x > 7.7)) return true;
    for (const c of colliders) {
      if (x + radius > c.minX && x - radius < c.maxX && z + radius > c.minZ && z - radius < c.maxZ) {
        return true;
      }
    }
    return false;
  };

  // Per-frame environment animation
  const updateWorld = (dt, elapsed, visionActive, snifferActive) => {
    // Ocean gentle waves
    const pos = oceanGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, oceanBaseY[i] + Math.sin(vx * 0.14 + elapsed * 1.6) * 0.22 + Math.cos(vz * 0.18 + elapsed * 1.2) * 0.16);
    }
    pos.needsUpdate = true;

    // Palm sway
    for (const p of animated.palms) {
      p.crown.rotation.z = Math.sin(elapsed * 1.4 + p.phase) * 0.07;
      p.crown.rotation.x = Math.cos(elapsed * 1.1 + p.phase) * 0.05;
    }

    // Sailboats bob
    for (const b of animated.boats) {
      b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.5 + b.phase) * 0.18;
      b.mesh.rotation.z = Math.sin(elapsed * 1.2 + b.phase) * 0.06;
    }

    // Clouds drift
    for (const c of animated.clouds) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 110) c.mesh.position.x = -110;
    }

    // Seagulls circle & flap
    for (const g of animated.gulls) {
      g.angle += g.speed * dt;
      g.mesh.position.set(
        Math.cos(g.angle) * g.radius,
        g.height + Math.sin(elapsed * 2 + g.angle) * 0.6,
        -50 + Math.sin(g.angle) * g.radius * 0.75
      );
      g.mesh.rotation.y = -g.angle;
      const flap = Math.sin(elapsed * 8 + g.angle * 3) * 0.45;
      g.wL.rotation.z = flap;
      g.wR.rotation.z = -flap;
    }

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

  return { isBlocked, updateWorld, animated };
}
