// City life (phase 7): pedestrians on the sidewalks who step aside for you and the Blueberry, joggers on the
// promenade, and S.B.P.D. patrol cruisers with flashing lightbars that brake for whatever is ahead.
// Gulls, sailboats and the straight-line traffic stay in world.js.
import * as THREE from 'three';
import { createCharacter, animateCharacter } from './characters.js';

// Back-and-forth walking lines (all on sidewalks or the promenade, clear of buildings)
const WALKS = [
  [[-58, 9.2], [-20, 9.2]],
  [[-12, 9.2], [24, 9.2]],
  [[30, 9.4], [60, 9.4]],
  [[-56, 19.7], [-8, 19.7]],
  [[4, 19.7], [56, 19.7]],
  [[-62, -25.9], [-30, -25.9]],
  [[10, -25.9], [64, -25.9]],
  [[-14.2, -14], [-14.2, 6]],
  [[30.2, -14], [30.2, 6]],
  [[-60, -16.6], [-24, -16.6]],
  [[34, -16.6], [66, -16.6]],
  [[-48, -30.5], [-30, -30.5]]
];
const JOG = [[-70, -28.5], [70, -28.5]];
const PATROL = [[-18, -24], [26, -24], [26, 12], [-18, 12]];

const PALETTE = {
  shirt: ['#ef765e', '#4fd1be', '#f4c84a', '#f6f1e7', '#7a5aa6', '#2b7bb9', '#d96b59', '#8fe388'],
  pants: ['#2b3947', '#5a6b78', '#1f2a30', '#c9b68f', '#3b3226'],
  skin: ['#f1c9a5', '#dfae8c', '#c98e68', '#a26a45', '#7a4b32', '#5c3a26'],
  hair: ['#2a1d17', '#4a2b20', '#c9a04a', '#1a1a1a', '#8b6b4a', '#bdbdbd']
};
const pick = (arr, i) => arr[i % arr.length];

export function createCityLife({ scene, quality, settings, groundAt }) {
  const counts = quality === 'high' ? { peds: 12, jog: 2, cops: 2 } : quality === 'medium' ? { peds: 8, jog: 2, cops: 1 } : { peds: 4, jog: 1, cops: 1 };
  const people = [];
  const tmp = new THREE.Vector3();

  const addPerson = (path, i, speed, jogger = false) => {
    const mesh = createCharacter({
      shirt: pick(PALETTE.shirt, i * 3 + (jogger ? 5 : 0)),
      pants: pick(PALETTE.pants, i * 2 + 1),
      skin: pick(PALETTE.skin, i * 5 + 2),
      hair: pick(PALETTE.hair, i * 7 + 3)
    });
    mesh.scale.setScalar(0.94 + ((i * 37) % 10) / 100);
    // Shadows from a crowd cost a draw call per body part: only on High
    if (quality !== 'high') mesh.traverse((o) => (o.castShadow = false));
    scene.add(mesh);
    const [a, b] = path;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    people.push({ mesh, a, b, len, s: ((i * 0.37) % 1) * len, dir: i % 2 ? 1 : -1, speed, side: 0, wait: 0, jogger });
  };
  for (let i = 0; i < counts.peds; i++) addPerson(WALKS[i % WALKS.length], i, 1.15 + ((i * 13) % 5) * 0.1);
  for (let i = 0; i < counts.jog; i++) addPerson(JOG, 40 + i, 3.4 + i * 0.4, true);

  // Patrol cruisers with a flashing lightbar
  const body = new THREE.MeshStandardMaterial({ color: '#1f2f3c', roughness: 0.45, metalness: 0.3 });
  const white = new THREE.MeshStandardMaterial({ color: '#f4f2ec', roughness: 0.4 });
  const redM = new THREE.MeshStandardMaterial({ color: '#e63946', emissive: '#e63946', emissiveIntensity: 0.2 });
  const blueM = new THREE.MeshStandardMaterial({ color: '#2b82d9', emissive: '#2b82d9', emissiveIntensity: 0.2 });
  const tyre = new THREE.MeshStandardMaterial({ color: '#1a2024', roughness: 0.9 });
  const box = (g, x, y, z, w, h, d, m) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  const perimeter = PATROL.reduce((n, p, i) => n + Math.hypot(PATROL[(i + 1) % PATROL.length][0] - p[0], PATROL[(i + 1) % PATROL.length][1] - p[1]), 0);
  const cops = [];
  for (let i = 0; i < counts.cops; i++) {
    const g = new THREE.Group();
    box(g, 0, 0.62, 0, 2.0, 0.62, 4.3, body);
    box(g, 0, 1.18, -0.1, 1.7, 0.52, 2.1, white);
    box(g, -0.3, 1.5, -0.1, 0.5, 0.13, 0.26, redM);
    box(g, 0.3, 1.5, -0.1, 0.5, 0.13, 0.26, blueM);
    [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]].forEach(([x, z]) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 12), tyre);
      w.rotation.z = Math.PI / 2;
      w.position.set(x, 0.34, z);
      g.add(w);
    });
    if (quality !== 'high') g.traverse((o) => (o.castShadow = false));
    scene.add(g);
    cops.push({ g, s: (i / counts.cops) * perimeter, speed: 7.5, cur: 7.5 });
  }

  // Point on the patrol loop at distance s, plus its heading
  function loopAt(s) {
    s = ((s % perimeter) + perimeter) % perimeter;
    for (let i = 0; i < PATROL.length; i++) {
      const a = PATROL[i];
      const b = PATROL[(i + 1) % PATROL.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= l) {
        const t = s / l;
        return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) };
      }
      s -= l;
    }
    return { x: PATROL[0][0], z: PATROL[0][1], yaw: 0 };
  }

  // ctx: { player: Vector3, car: Vector3, carSpeed, elapsed, inside }
  function update(dt, ctx) {
    for (const p of people) {
      const ax = p.a[0];
      const az = p.a[1];
      const dx = (p.b[0] - ax) / p.len;
      const dz = (p.b[1] - az) / p.len;
      // perpendicular for sidestepping
      const px = -dz;
      const pz = dx;
      const here = tmp.set(ax + dx * p.s + px * p.side, 0, az + dz * p.s + pz * p.side);
      // Avoid the player on foot and the Blueberry (bigger berth, and only when it's moving)
      let want = 0;
      let stop = false;
      const toP = Math.hypot(ctx.player.x - here.x, ctx.player.z - here.z);
      if (!ctx.inside && toP < 2.2) {
        const across = (ctx.player.x - here.x) * px + (ctx.player.z - here.z) * pz;
        want = across > 0 ? -1.3 : 1.3;
        stop = toP < 1.1;
      }
      const toC = Math.hypot(ctx.car.x - here.x, ctx.car.z - here.z);
      if (Math.abs(ctx.carSpeed) > 3 && toC < 7) {
        const across = (ctx.car.x - here.x) * px + (ctx.car.z - here.z) * pz;
        want = across > 0 ? -2.6 : 2.6;
      }
      p.side += (want - p.side) * Math.min(1, dt * (want ? 5 : 1.2));
      let moving = 0;
      if (!stop) {
        p.s += p.dir * p.speed * dt;
        if (p.s > p.len) {
          p.s = p.len;
          p.dir = -1;
        } else if (p.s < 0) {
          p.s = 0;
          p.dir = 1;
        }
        moving = p.speed;
      }
      const x = ax + dx * p.s + px * p.side;
      const z = az + dz * p.s + pz * p.side;
      p.mesh.position.set(x, groundAt(x, z), z);
      p.mesh.rotation.y = Math.atan2(dx * p.dir, dz * p.dir);
      animateCharacter(p.mesh, dt, moving * (p.jogger ? 1.6 : 1), ctx.elapsed);
    }

    for (const c of cops) {
      const at = loopAt(c.s);
      const ahead = loopAt(c.s + 7);
      // brake for the player or the Blueberry in front
      const blockedAhead = [ctx.player, ctx.car].some((v) => Math.hypot(v.x - ahead.x, v.z - ahead.z) < 4.2);
      c.cur += ((blockedAhead ? 0 : c.speed) - c.cur) * Math.min(1, dt * 3);
      c.s += c.cur * dt;
      c.g.position.set(at.x, groundAt(at.x, at.z) + 0.02, at.z);
      let d = at.yaw - c.g.rotation.y;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      c.g.rotation.y += d * Math.min(1, dt * 6);
    }
    // Lightbar: alternate red/blue (a slow, soft pulse with Reduce Motion; never a strobe)
    const rate = settings.reduceMotion ? 1.2 : 2.6;
    const ph = Math.sin(ctx.elapsed * Math.PI * rate);
    redM.emissiveIntensity = 0.3 + Math.max(0, ph) * 1.6;
    blueM.emissiveIntensity = 0.3 + Math.max(0, -ph) * 1.6;
  }

  return { update, people, cops };
}
