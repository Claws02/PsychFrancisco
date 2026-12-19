// Shawn's Hyper-Observant Vision: freeze-frame punch-in + gold flash, holographic memory echoes that
// re-enact the 2:10–2:25 PM window on a scrubbable timeline, and tap-to-inspect micro-clues that snap
// Polaroids straight from the WebGL canvas into the Case Notebook.
import * as THREE from 'three';
import { createCharacter, animateCharacter } from './characters.js';

// Additive gold hologram: fresnel rim, moving scanlines, gentle flicker.
export function createHoloMaterial(color = '#ffd36b') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN;
      varying vec3 vView;
      varying float vY;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vY = wp.y;
        vN = normalize(mat3(modelMatrix) * normal);
        vView = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec3 vN;
      varying vec3 vView;
      varying float vY;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.0);
        float scan = 0.55 + 0.45 * sin(vY * 38.0 - uTime * 9.0);
        float flicker = 0.85 + 0.15 * sin(uTime * 23.0);
        float a = (0.18 + rim * 0.8) * scan * flicker * uOpacity;
        gl_FragColor = vec4(uColor * (0.6 + rim), a);
      }
    `
  });
}

function makeEcho(look, holo) {
  const mesh = createCharacter(look);
  mesh.traverse((o) => {
    if (o.isMesh) {
      o.material = holo;
      o.castShadow = false;
      o.receiveShadow = false;
    }
  });
  mesh.visible = false;
  return mesh;
}

function makeHoloBoat(holo) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 3.4), holo);
  hull.position.y = 0.1;
  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.4), holo);
  motor.position.set(0, 0.35, -1.8);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.5), holo); // the lockbox
  box.position.set(0, 0.55, 0.4);
  g.add(hull, motor, box);
  g.visible = false;
  return g;
}

// Linear interpolation through [t, x, z, pose] keys.
function sampleKeys(keys, t) {
  if (t <= keys[0][0]) return { x: keys[0][1], z: keys[0][2], pose: keys[0][3], moving: false, heading: 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = (t - a[0]) / Math.max(0.0001, b[0] - a[0]);
      const dx = b[1] - a[1];
      const dz = b[2] - a[2];
      const moving = Math.hypot(dx, dz) > 0.2;
      return { x: a[1] + dx * k, z: a[2] + dz * k, pose: moving ? 'walk' : a[3], moving, heading: Math.atan2(dx, dz) };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l[1], z: l[2], pose: l[3], moving: false, heading: 0 };
}

function applyPose(mesh, pose, elapsed) {
  const u = mesh.userData;
  if (!u || !u.leftArm) return;
  if (pose === 'lower') {
    u.leftArm.rotation.x = -1.2;
    u.rightArm.rotation.x = -1.2;
    u.rig.rotation.x = 0.35 + Math.sin(elapsed * 2) * 0.05;
  } else if (pose === 'point') {
    u.rightArm.rotation.x = -1.5;
    u.leftArm.rotation.x = 0;
    u.rig.rotation.x = 0;
  } else if (pose === 'climb') {
    const s = Math.sin(elapsed * 6);
    u.leftArm.rotation.x = -2.4 + s * 0.4;
    u.rightArm.rotation.x = -2.4 - s * 0.4;
    u.rig.rotation.x = 0;
  } else if (pose === 'sit') {
    u.leftLeg.rotation.x = -1.4;
    u.rightLeg.rotation.x = -1.4;
    u.rig.position.y = -0.45;
    u.rig.rotation.x = 0;
  } else {
    u.rig.rotation.x = 0;
  }
}

export function createVision({ scene, camera, renderer, postfx, audio, settings, data, onInspect }) {
  const holo = createHoloMaterial('#ffd36b');
  const holoBoatMat = createHoloMaterial('#ffe8a8');
  const echoes = data.echoes.map((e) => {
    const mesh = makeEcho(e.look, holo);
    scene.add(mesh);
    return { ...e, mesh };
  });
  const boat = data.boat ? makeHoloBoat(holoBoatMat) : null;
  if (boat) scene.add(boat);

  // Micro-clues: a small glint + an invisible, generous hit sphere for easy tapping on a phone.
  const sparkleTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    gr.addColorStop(0, 'rgba(255,248,220,1)');
    gr.addColorStop(0.35, 'rgba(255,214,110,0.85)');
    gr.addColorStop(1, 'rgba(255,214,110,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const hitGeo = new THREE.SphereGeometry(0.55, 8, 6);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const micro = data.microClues.map((m) => {
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkleTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending }));
    spr.position.set(m.x, m.y + 0.15, m.z);
    spr.scale.setScalar(0.7);
    scene.add(spr);
    const hit = new THREE.Mesh(hitGeo, hitMat);
    hit.position.set(m.x, m.y, m.z);
    hit.userData.microId = m.id;
    scene.add(hit);
    return { ...m, spr, hit };
  });

  const ui = {
    bar: document.getElementById('timelineBar'),
    range: document.getElementById('timelineRange'),
    clock: document.getElementById('timelineClock'),
    event: document.getElementById('timelineEvent'),
    play: document.getElementById('timelinePlay'),
    ticks: document.getElementById('timelineTicks')
  };
  const TL = data.timeline;
  if (ui.ticks) {
    ui.ticks.innerHTML = '';
    data.events.forEach((ev) => {
      const tick = document.createElement('span');
      tick.className = 'tl-tick';
      tick.style.left = `${(ev.t / TL.minutes) * 100}%`;
      tick.title = ev.label;
      ui.ticks.appendChild(tick);
    });
  }

  const st = {
    active: false,
    t: 0, // minutes after 2:10
    playing: true,
    freeze: 0, // seconds of freeze-frame left
    flash: 0,
    baseFov: camera.fov,
    found: new Set()
  };

  const clockLabel = (t) => {
    const total = TL.startHour * 60 + TL.startMinute + t;
    const h = Math.floor(total / 60);
    const m = Math.floor(total % 60);
    const s = Math.floor((total % 1) * 60);
    return `${h % 12 || 12}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  };

  function renderTimelineUI() {
    if (!ui.bar) return;
    ui.range.value = String(Math.round((st.t / TL.minutes) * 1000));
    ui.clock.textContent = clockLabel(st.t);
    let cur = data.events[0];
    for (const ev of data.events) if (ev.t <= st.t + 0.05) cur = ev;
    ui.event.textContent = cur.label;
    ui.play.textContent = st.playing ? '❚❚' : '▶';
    ui.play.setAttribute('aria-label', st.playing ? 'Pause the timeline' : 'Play the timeline');
  }

  if (ui.range) {
    ui.range.addEventListener('input', () => {
      st.t = (ui.range.value / 1000) * TL.minutes;
      st.playing = false;
      renderTimelineUI();
    });
    ui.play.addEventListener('click', () => {
      st.playing = !st.playing;
      if (st.playing && st.t >= TL.minutes - 0.01) st.t = 0;
      renderTimelineUI();
    });
  }

  function activate() {
    st.active = true;
    st.t = 0;
    st.playing = true;
    if (!settings.reduceMotion) {
      st.freeze = 0.55;
      st.flash = 0.85;
    }
    if (ui.bar) ui.bar.classList.remove('hidden');
    renderTimelineUI();
  }

  function deactivate() {
    st.active = false;
    st.freeze = 0;
    if (ui.bar) ui.bar.classList.add('hidden');
    echoes.forEach((e) => (e.mesh.visible = false));
    if (boat) boat.visible = false;
  }

  // Polaroid capture: queued, then grabbed right after the frame renders (the drawing buffer is valid then).
  let pendingSnap = null;
  function queueSnap(screenX, screenY, caption, meta) {
    pendingSnap = { screenX, screenY, caption, meta };
  }

  function afterRender() {
    if (!pendingSnap) return null;
    const p = pendingSnap;
    pendingSnap = null;
    const src = renderer.domElement;
    const cw = src.width;
    const ch = src.height;
    const scale = cw / Math.max(1, window.innerWidth);
    const size = Math.min(cw, ch) * 0.55;
    let sx = p.screenX * scale - size / 2;
    let sy = p.screenY * scale - size / 2;
    sx = Math.max(0, Math.min(cw - size, sx));
    sy = Math.max(0, Math.min(ch - size, sy));
    const out = document.createElement('canvas');
    out.width = out.height = 220;
    const g = out.getContext('2d');
    let img = '';
    try {
      g.drawImage(src, sx, sy, size, size, 0, 0, 220, 220);
      // warm instant-film grade
      g.fillStyle = 'rgba(255, 200, 120, 0.10)';
      g.fillRect(0, 0, 220, 220);
      img = out.toDataURL('image/jpeg', 0.72);
    } catch (_) {
      img = '';
    }
    return { img, caption: p.caption, ...p.meta };
  }

  // Tap / click to inspect. Returns true if something was hit.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function tryInspect(clientX, clientY, extraTargets = []) {
    if (!st.active) return false;
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    ray.far = 26;
    const targets = micro.filter((m) => !st.found.has(m.id)).map((m) => m.hit).concat(extraTargets);
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) return false;
    let obj = hit.object;
    while (obj && !obj.userData.microId && !obj.userData.clueId) obj = obj.parent;
    if (!obj) return false;
    if (obj.userData.microId) {
      const m = micro.find((x) => x.id === obj.userData.microId);
      st.found.add(m.id);
      st.t = m.timeHint;
      st.playing = false;
      renderTimelineUI();
      queueSnap(clientX, clientY, m.name, { kind: 'micro', id: m.id, fact: m.fact });
      st.flash = settings.reduceMotion ? 0 : 0.35;
      audio.playCamera ? audio.playCamera() : audio.playClick();
      onInspect && onInspect({ kind: 'micro', ref: m });
      return true;
    }
    onInspect && onInspect({ kind: 'clue', id: obj.userData.clueId, clientX, clientY });
    return true;
  }

  function setFound(ids) {
    st.found = new Set(ids);
  }

  function update(dt, elapsed, playerPos) {
    holo.uniforms.uTime.value = elapsed;
    holoBoatMat.uniforms.uTime.value = elapsed;
    // freeze-frame punch-in, then settle to a slightly tighter lens while Vision is on
    const targetFov = st.active ? (settings.reduceMotion ? st.baseFov : st.baseFov - 6) : st.baseFov;
    if (st.freeze > 0) {
      st.freeze -= dt;
      camera.fov += (st.baseFov - 18 - camera.fov) * Math.min(1, dt * 14);
    } else {
      camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4);
    }
    camera.updateProjectionMatrix();
    st.flash = Math.max(0, st.flash - dt * 2.2);
    postfx.fx.flash = st.flash;

    const fade = st.active ? 1 : 0;
    holo.uniforms.uOpacity.value += (fade - holo.uniforms.uOpacity.value) * Math.min(1, dt * 4);
    holoBoatMat.uniforms.uOpacity.value = holo.uniforms.uOpacity.value * 0.8;
    if (!st.active) {
      micro.forEach((m) => (m.spr.material.opacity = Math.max(0, m.spr.material.opacity - dt * 3)));
      return;
    }
    if (st.playing && st.freeze <= 0) {
      st.t += dt * (data.timeline.minutes / 15); // 15 s to replay the window
      if (st.t > data.timeline.minutes) st.t = 0;
      renderTimelineUI();
    }
    echoes.forEach((e) => {
      const s = sampleKeys(e.keys, st.t);
      e.mesh.position.set(s.x, s.z < -33.5 && Math.abs(s.x) < 8.5 ? 0.22 : 0, s.z);
      if (s.moving) e.mesh.rotation.y = s.heading;
      e.mesh.userData.rig.position.y = 0;
      animateCharacter(e.mesh, dt, s.moving ? 4.2 : 0, elapsed);
      applyPose(e.mesh, s.pose, elapsed);
      e.mesh.visible = !playerPos || Math.hypot(playerPos.x - s.x, playerPos.z - s.z) < 60;
    });
    if (boat) {
      const s = sampleKeys(data.boat.map(([t, x, z]) => [t, x, z, 'idle']), st.t);
      boat.position.set(s.x, -0.35 + Math.sin(elapsed * 1.6) * 0.08, s.z);
      if (s.moving) boat.rotation.y = s.heading;
      boat.visible = true;
    }
    micro.forEach((m) => {
      const done = st.found.has(m.id);
      const pulse = 0.65 + 0.35 * Math.sin(elapsed * 5 + m.x);
      m.spr.material.opacity = done ? 0.15 : pulse;
      m.spr.scale.setScalar(done ? 0.35 : 0.55 + pulse * 0.25);
    });
  }

  return {
    activate,
    deactivate,
    update,
    afterRender,
    queueSnap,
    tryInspect,
    setFound,
    get active() {
      return st.active;
    },
    get t() {
      return st.t;
    },
    clockLabel,
    micro,
    st
  };
}
