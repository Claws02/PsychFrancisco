// Gus's Super Sniffer: drifting 3D ribbon scent trails, colour-coded AND labelled by scent, that the
// player can physically follow across town. Reaching the end of a trail logs it in the Case Notebook.
import * as THREE from 'three';

function ribbonMaterial(color) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `
      uniform float uTime;
      attribute float aAlong;
      varying float vAlong;
      varying float vAcross;
      void main() {
        vAlong = aAlong;
        vAcross = uv.y;
        vec3 p = position;
        // drift: the ribbon breathes and curls in the sea breeze
        p.y += sin(aAlong * 0.9 + uTime * 1.7) * 0.22;
        p.x += sin(aAlong * 0.6 + uTime * 1.1) * 0.18;
        p.z += cos(aAlong * 0.7 + uTime * 1.3) * 0.18;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlong;
      varying float vAcross;
      void main() {
        float edge = smoothstep(0.0, 0.35, vAcross) * smoothstep(1.0, 0.65, vAcross);
        float flow = 0.45 + 0.55 * smoothstep(0.2, 1.0, sin(vAlong * 1.6 - uTime * 3.2) * 0.5 + 0.5);
        gl_FragColor = vec4(uColor * (0.9 + flow * 0.5), edge * (0.35 + flow * 0.55) * uOpacity);
      }
    `
  });
}

// A flat strip that twists slowly along a smooth curve through the trail points.
function ribbonGeometry(points, width = 0.6, groundAt = () => 0) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z], i) => new THREE.Vector3(x, groundAt(x, z) + 1.25 + Math.sin(i * 1.7) * 0.25, z)));
  const len = curve.getLength();
  const segs = Math.max(24, Math.round(len * 5));
  const pos = [];
  const uv = [];
  const along = [];
  const idx = [];
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const twist = t * Math.PI * 3;
    side.crossVectors(tan, up).normalize().applyAxisAngle(tan, Math.sin(twist) * 0.9);
    const w = width * (0.6 + 0.4 * Math.sin(t * Math.PI));
    pos.push(p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
    uv.push(t, 0, t, 1);
    along.push(t * len, t * len);
    if (i < segs) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(idx);
  return { geometry: g, curve };
}

export function createSniffer({ scene, data }) {
  const ground = data.groundAt || (() => 0);
  const trails = data.trails.map((t) => {
    const scent = data.scents[t.scent];
    const { geometry, curve } = ribbonGeometry(t.points, 0.6, ground);
    const material = ribbonMaterial(scent.color);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    mesh.visible = false;
    scene.add(mesh);
    // a second, thinner strand offset in phase for a braided look
    const strand = new THREE.Mesh(ribbonGeometry(t.points.map(([x, z]) => [x + 0.25, z - 0.2]), 0.22, ground).geometry, material);
    strand.frustumCulled = false;
    strand.renderOrder = 5;
    strand.visible = false;
    scene.add(strand);
    const end = t.points[t.points.length - 1];
    const start = t.points[0];
    return { ...t, scent, mesh, strand, material, curve, end: { x: end[0], z: end[1] }, start: { x: start[0], z: start[1] } };
  });

  const chip = document.getElementById('scentChip');
  const chipDot = document.getElementById('scentChipDot');
  const chipText = document.getElementById('scentChipText');
  const st = { active: false, followed: new Set() };
  const tmp = new THREE.Vector3();

  function nearestDistance(trail, pos) {
    let best = Infinity;
    for (let i = 0; i <= 20; i++) {
      trail.curve.getPointAt(i / 20, tmp);
      best = Math.min(best, Math.hypot(tmp.x - pos.x, tmp.z - pos.z));
    }
    return best;
  }

  // Returns a trail id when the player reaches the end of a trail for the first time.
  function update(dt, elapsed, playerPos) {
    let reached = null;
    let nearest = null;
    let nearestD = Infinity;
    trails.forEach((t) => {
      t.material.uniforms.uTime.value = elapsed;
      const target = st.active ? 1 : 0;
      const u = t.material.uniforms.uOpacity;
      u.value += (target - u.value) * Math.min(1, dt * 3);
      const vis = u.value > 0.01;
      t.mesh.visible = vis;
      t.strand.visible = vis;
      if (!st.active || !playerPos) return;
      const d = nearestDistance(t, playerPos);
      if (d < nearestD) {
        nearestD = d;
        nearest = t;
      }
      if (!st.followed.has(t.id) && Math.hypot(playerPos.x - t.end.x, playerPos.z - t.end.z) < 2.6 && d < 3) {
        st.followed.add(t.id);
        reached = t;
      }
    });
    if (chip) {
      const show = st.active && nearest && nearestD < 16;
      chip.classList.toggle('hidden', !show);
      if (show) {
        chipDot.style.background = nearest.scent.color;
        const done = st.followed.has(nearest.id) ? ' ✓' : '';
        chipText.textContent = `${nearest.scent.label} → ${nearest.endLabel}${done}`;
      }
    }
    return reached;
  }

  return {
    update,
    trails,
    setActive(v) {
      st.active = v;
      if (!v && chip) chip.classList.add('hidden');
    },
    setFollowed(ids) {
      st.followed = new Set(ids);
    },
    get followed() {
      return st.followed;
    }
  };
}
