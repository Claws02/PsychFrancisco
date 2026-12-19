// Blueberry handling and effects (phase 7): a velocity model with grip (so the car slides when you drift),
// spring suspension (pitch under braking/acceleration, roll in corners), skid marks, drift smoke,
// reverse lights. main.js feeds it input each frame and moves the car with its velocity.
import * as THREE from 'three';

const MAX_FWD = 19;
const MAX_REV = 8;

export function createVehicle({ scene, car, quality, settings, groundAt, isBlocked }) {
  const vel = new THREE.Vector3();
  const f = new THREE.Vector3();
  const r = new THREE.Vector3();
  const spring = { pitch: 0, pitchV: 0, roll: 0, rollV: 0, bounce: 0, bounceV: 0 };
  const st = { vF: 0, vR: 0, yawRate: 0, lastVF: 0, skidding: false, smokeT: 0, bumpT: 0 };

  // Skid marks: a recycled pool of flat dark quads
  const POOL = quality === 'high' ? 320 : quality === 'medium' ? 180 : 70;
  const skidMat = new THREE.MeshBasicMaterial({ color: '#1b1b1b', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const skidGeo = new THREE.PlaneGeometry(0.24, 0.55);
  skidGeo.rotateX(-Math.PI / 2);
  const skids = new THREE.InstancedMesh(skidGeo, skidMat, POOL);
  skids.frustumCulled = false;
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < POOL; i++) skids.setMatrixAt(i, hidden);
  scene.add(skids);
  let skidIdx = 0;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const tmp = new THREE.Vector3();
  const lastMark = [new THREE.Vector3(1e9, 0, 0), new THREE.Vector3(1e9, 0, 0)];

  // Reverse lights: two small white lamps beside the taillights
  const revMat = new THREE.MeshStandardMaterial({ color: '#f4f4f4', emissive: '#ffffff', emissiveIntensity: 0 });
  [-0.32, 0.32].forEach((x) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.04), revMat);
    m.position.set(x, 0.62, -2.04);
    car.userData.chassis.add(m);
  });

  // Drift smoke: a small pool of soft sprites that grow and fade
  const smokeTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(235,235,230,0.9)');
    grad.addColorStop(1, 'rgba(235,235,230,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const puffs = Array.from({ length: quality === 'low' ? 12 : 36 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false;
    scene.add(s);
    return { s, life: 0 };
  });
  let puffIdx = 0;
  function spawnSmoke(p) {
    const pf = puffs[puffIdx];
    puffIdx = (puffIdx + 1) % puffs.length;
    pf.s.position.set(p.x, groundAt(p.x, p.z) + 0.3, p.z);
    pf.life = 1;
    pf.s.visible = true;
  }
  function updateSmoke(dt) {
    for (const pf of puffs) {
      if (pf.life <= 0) continue;
      pf.life -= dt * 0.9;
      const k = 1 - pf.life;
      pf.s.scale.setScalar(0.6 + k * 2.4);
      pf.s.position.y += dt * 0.6;
      pf.s.material.opacity = Math.max(0, pf.life) * 0.55;
      if (pf.life <= 0) pf.s.visible = false;
    }
  }

  const rearWheel = (side) => tmp.set(side * 0.95, 0, -1.25).applyAxisAngle(up, car.rotation.y).add(car.position);

  function markSkid(side) {
    const p = rearWheel(side);
    const last = lastMark[side > 0 ? 1 : 0];
    if (p.distanceToSquared(last) < 0.16) return; // one mark every 40 cm
    last.copy(p);
    q.setFromAxisAngle(up, car.rotation.y);
    m4.compose(new THREE.Vector3(p.x, groundAt(p.x, p.z) + 0.03, p.z), q, one);
    skids.setMatrixAt(skidIdx, m4);
    skidIdx = (skidIdx + 1) % POOL;
    skids.instanceMatrix.needsUpdate = true;
  }

  function reset() {
    vel.set(0, 0, 0);
    st.vF = st.vR = st.yawRate = 0;
  }

  // input: { throttle: -1..1, steer: -1..1, drift: bool }
  // returns { speed (forward m/s), slip (sideways m/s), blocked, skidding }
  function update(dt, input) {
    updateSmoke(dt);
    const yaw = car.rotation.y;
    f.set(Math.sin(yaw), 0, Math.cos(yaw));
    r.set(Math.cos(yaw), 0, -Math.sin(yaw));
    let vF = vel.dot(f);
    let vR = vel.dot(r);
    const thr = input.throttle;
    const braking = thr * vF < -0.5; // pushing against the direction of travel
    if (Math.abs(thr) > 0.05) vF += thr * (braking ? 34 : 22) * dt;
    else vF *= Math.pow(input.drift ? 0.2 : 0.32, dt * 3);
    if (input.drift) vF *= Math.pow(0.55, dt); // handbrake scrubs speed
    vF = THREE.MathUtils.clamp(vF, -MAX_REV, MAX_FWD);
    if (Math.abs(vF) < 0.08 && Math.abs(thr) < 0.05) vF = 0;

    // Sideways grip: strong normally, weak on the handbrake (that's the drift)
    const grip = input.drift ? 2.2 : 9;
    vR *= Math.exp(-grip * dt);

    // Steering: turn rate grows with speed up to ~6 m/s; reversing flips it
    const steerAmt = THREE.MathUtils.clamp(Math.abs(vF) / 6, 0, 1) * Math.sign(vF || 1);
    const turnRate = input.drift ? 3.1 : 2.15;
    st.yawRate = -input.steer * turnRate * steerAmt;
    if (Math.abs(vF) > 0.35) car.rotation.y += st.yawRate * dt;
    // Kick the tail out when drifting through a turn
    if (input.drift && Math.abs(vF) > 6) vR += -input.steer * Math.abs(vF) * 0.3 * dt;

    vel.copy(f).multiplyScalar(vF).addScaledVector(r, vR);
    const nx = car.position.x + vel.x * dt;
    const nz = car.position.z + vel.z * dt;
    let blocked = false;
    if (!isBlocked(nx, nz, 1.35)) {
      car.position.x = nx;
      car.position.z = nz;
    } else {
      blocked = true;
      vel.multiplyScalar(-0.35);
      vF = vel.dot(f);
      vR = vel.dot(r);
    }

    // Suspension springs: pitch from longitudinal accel, roll from lateral accel, bounce on bumps
    const accel = (vF - st.lastVF) / Math.max(dt, 1e-3);
    st.lastVF = vF;
    const latAcc = vF * st.yawRate + vR * 2;
    const tPitch = THREE.MathUtils.clamp(-accel * 0.0045, -0.07, 0.07);
    const tRoll = THREE.MathUtils.clamp(latAcc * 0.006, -0.08, 0.08);
    const k = 90;
    const c = 11;
    spring.pitchV += ((tPitch - spring.pitch) * k - spring.pitchV * c) * dt;
    spring.pitch += spring.pitchV * dt;
    spring.rollV += ((tRoll - spring.roll) * k - spring.rollV * c) * dt;
    spring.roll += spring.rollV * dt;
    st.bumpT += Math.abs(vF) * dt;
    const bumpy = settings.reduceMotion ? 0 : 0.012 * Math.min(1, Math.abs(vF) / 10);
    const ch = car.userData.chassis;
    ch.rotation.x = spring.pitch;
    ch.rotation.z = spring.roll;
    ch.position.y = Math.sin(st.bumpT * 2.1) * bumpy + Math.sin(st.bumpT * 5.3) * bumpy * 0.4;

    // Skids and smoke
    const skidding = Math.abs(vR) > 2.0 || (braking && Math.abs(vF) > 9) || (input.drift && Math.abs(vF) > 7);
    if (skidding) {
      markSkid(-1);
      markSkid(1);
      st.smokeT -= dt;
      if (st.smokeT <= 0 && Math.abs(vR) + Math.abs(vF) * 0.3 > 4) {
        st.smokeT = quality === 'low' ? 0.12 : 0.05;
        spawnSmoke(rearWheel(-1).clone());
        spawnSmoke(rearWheel(1).clone());
      }
    } else lastMark.forEach((v) => v.set(1e9, 0, 0));
    st.skidding = skidding;

    revMat.emissiveIntensity = vF < -0.3 ? 1.6 : 0;
    st.vF = vF;
    st.vR = vR;
    return { speed: vF, slip: vR, blocked, skidding, braking };
  }

  return {
    update,
    reset,
    updateSmoke,
    get speed() {
      return st.vF;
    },
    get slip() {
      return st.vR;
    },
    st
  };
}
