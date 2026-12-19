import * as THREE from 'three';

const stdMat = (color, roughness = 0.8, metalness = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function createCharacter(config) {
  const {
    shirt = '#48769b',
    pants = '#2b3945',
    skin = '#d69d78',
    hair = '#3a2b22',
    shoes = '#22282e',
    tie = null,
    hat = null,
    jacket = null,
    scale = 1
  } = config;

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Subtle shadow disc on ground
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.45, 16),
    new THREE.MeshBasicMaterial({ color: 0x0d1b24, transparent: true, opacity: 0.25 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  const rig = new THREE.Group();
  root.add(rig);

  // Legs
  const makeLeg = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.78, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.24), stdMat(pants, 0.88));
    leg.position.y = -0.36;
    leg.castShadow = true;
    pivot.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.34), stdMat(shoes, 0.65));
    shoe.position.set(0, -0.71, 0.05);
    shoe.castShadow = true;
    pivot.add(shoe);
    return pivot;
  };

  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  rig.add(leftLeg, rightLeg);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 1.15, 0);
  rig.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.76, 0.3), stdMat(shirt, 0.8));
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  if (jacket) {
    const lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.77, 0.32), stdMat(jacket, 0.75));
    lapelL.position.set(-0.21, 0, 0);
    const lapelR = lapelL.clone();
    lapelR.position.set(0.21, 0, 0);
    torso.add(lapelL, lapelR);
  }

  if (tie) {
    const tieMesh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.04), stdMat(tie, 0.5));
    tieMesh.position.set(0, -0.02, 0.16);
    torso.add(tieMesh);
  }

  // Arms
  const makeArm = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.3, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.19), stdMat(jacket || shirt, 0.8));
    sleeve.position.y = -0.28;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), stdMat(skin, 0.7));
    hand.position.y = -0.62;
    pivot.add(hand);
    return pivot;
  };

  const leftArm = makeArm(-0.37);
  const rightArm = makeArm(0.37);
  torso.add(leftArm, rightArm);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.58, 0);
  torso.add(headGroup);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), stdMat(skin, 0.72));
  head.castShadow = true;
  headGroup.add(head);

  // Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1b242c' });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.03), eyeMat);
  eyeL.position.set(-0.1, 0.03, 0.215);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.1;
  headGroup.add(eyeL, eyeR);

  // Hair
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.45), stdMat(hair, 0.9));
  hairTop.position.set(0, 0.22, -0.01);
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.14), stdMat(hair, 0.9));
  hairBack.position.set(0, 0.04, -0.18);
  headGroup.add(hairBack);

  if (hat) {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 14), stdMat(hat, 0.85));
    brim.position.set(0, 0.28, 0.02);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.18, 14), stdMat(hat, 0.85));
    crown.position.set(0, 0.38, 0);
    headGroup.add(brim, crown);
  }

  root.userData = {
    rig,
    torso,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    walkPhase: Math.random() * Math.PI * 2
  };

  return root;
}

export function animateCharacter(char, dt, moveSpeed, elapsed) {
  const u = char.userData;
  if (!u || !u.leftLeg) return;
  if (moveSpeed > 0.15) {
    u.walkPhase += dt * Math.min(13, 6 + moveSpeed * 1.1);
    const swing = Math.sin(u.walkPhase) * 0.68;
    u.leftLeg.rotation.x = swing;
    u.rightLeg.rotation.x = -swing;
    u.leftArm.rotation.x = -swing * 0.75;
    u.rightArm.rotation.x = swing * 0.75;
    u.rig.position.y = Math.abs(Math.cos(u.walkPhase)) * 0.08;
  } else {
    u.leftLeg.rotation.x *= 0.82;
    u.rightLeg.rotation.x *= 0.82;
    u.leftArm.rotation.x *= 0.82;
    u.rightArm.rotation.x *= 0.82;
    u.rig.position.y = Math.sin(elapsed * 2.4 + u.walkPhase) * 0.02;
  }
}

// Snap a character to a still standing pose (used when a cutscene or interrogation teleports them mid-stride).
export function resetPose(char) {
  const u = char && char.userData;
  if (!u || !u.leftLeg) return;
  u.leftLeg.rotation.x = u.rightLeg.rotation.x = 0;
  u.leftArm.rotation.x = u.rightArm.rotation.x = 0;
  u.rig.position.y = 0;
}

// Create the iconic 2002 Blue Toyota Echo hatchback ("The Blueberry")
export function createBlueberry() {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#2b7bb9', roughness: 0.32, metalness: 0.35 });
  const cabinMat = new THREE.MeshStandardMaterial({ color: '#3388c9', roughness: 0.35, metalness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#1b3545', roughness: 0.15, metalness: 0.6 });
  const trimMat = stdMat('#1f2a30', 0.85, 0.1);
  const wheelMat = stdMat('#1a2024', 0.9);
  const hubMat = stdMat('#cfd9df', 0.3, 0.6);

  // Chassis
  const chassis = new THREE.Group();
  car.add(chassis);

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.68, 4.05), bodyMat);
  lower.position.set(0, 0.66, 0);
  lower.castShadow = true;
  lower.receiveShadow = true;
  chassis.add(lower);

  // Bumpers
  const fBumper = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.22), trimMat);
  fBumper.position.set(0, 0.44, 2.02);
  const rBumper = fBumper.clone();
  rBumper.position.z = -2.02;
  chassis.add(fBumper, rBumper);

  // Hatchback cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.68, 2.15), cabinMat);
  cabin.position.set(0, 1.3, -0.2);
  cabin.castShadow = true;
  chassis.add(cabin);

  // Windshields & side windows
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 0.08), glassMat);
  frontGlass.position.set(0, 1.28, 0.88);
  frontGlass.rotation.x = -0.25;
  chassis.add(frontGlass);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 0.08), glassMat);
  rearGlass.position.set(0, 1.28, -1.28);
  rearGlass.rotation.x = 0.2;
  chassis.add(rearGlass);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.46, 1.85), glassMat);
  sideGlass.position.set(0, 1.3, -0.2);
  chassis.add(sideGlass);

  // Headlights & Taillights
  const headlightMat = new THREE.MeshStandardMaterial({
    color: '#fff6d6',
    emissive: '#ffe9a3',
    emissiveIntensity: 0.35
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: '#c9332b',
    emissive: '#ff2b20',
    emissiveIntensity: 0.25
  });

  [-0.72, 0.72].forEach((x) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), headlightMat);
    hl.position.set(x, 0.74, 2.03);
    chassis.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.08), taillightMat);
    tl.position.set(x, 0.74, -2.03);
    chassis.add(tl);
  });

  // License plate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.22, 0.05), stdMat('#f6f1e7', 0.6));
  plate.position.set(0, 0.56, -2.05);
  chassis.add(plate);

  // Headlight spot beam (subtle, stronger at sunset/twilight)
  const headBeam = new THREE.SpotLight('#fff0c4', 0, 26, Math.PI / 5, 0.5, 1.4);
  headBeam.position.set(0, 0.85, 2.0);
  headBeam.target.position.set(0, 0, 14);
  chassis.add(headBeam, headBeam.target);

  // Wheels (front steer pivots + spin)
  const wheels = [];
  const frontPivots = [];
  const wheelPositions = [
    [-1.02, 0.38, 1.25, true],
    [1.02, 0.38, 1.25, true],
    [-1.02, 0.38, -1.25, false],
    [1.02, 0.38, -1.25, false]
  ];

  wheelPositions.forEach(([x, y, z, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), wheelMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.26, 12), hubMat);
    hub.rotation.z = Math.PI / 2;
    const wheelMesh = new THREE.Group();
    wheelMesh.add(tire, hub);
    pivot.add(wheelMesh);
    car.add(pivot);
    wheels.push(wheelMesh);
    if (isFront) frontPivots.push(pivot);
  });

  car.userData = {
    chassis,
    wheels,
    frontPivots,
    headlightMat,
    taillightMat,
    headBeam
  };

  return car;
}
