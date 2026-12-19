// Blueberry challenges (phase 6): checkpoint time trials you start by driving through a start ring, and
// smoothie deliveries you take from the Harbor Breeze counter. Best times are kept on this device
// (localStorage, top 5 per challenge); nothing leaves the phone.
import * as THREE from 'three';

const KEY = 'psych_sb_times_v1';

export const RUNS = [
  {
    id: 'run_cabrillo',
    name: 'Cabrillo Cruise',
    start: [8, -17.5],
    points: [[30, -22], [52, -22], [70, -20], [72, 4], [50, 14], [26, 14], [26, -14]]
  },
  {
    id: 'run_lighthouse',
    name: 'Lighthouse Dash',
    start: [-20, 10],
    points: [[0, 14], [30, 14], [60, 14], [74, 9], [80, 6]]
  },
  {
    id: 'run_marina',
    name: 'Marina Sprint',
    start: [-26, -18],
    points: [[-45, -22], [-62, -22], [-72, -26], [-72, -32]]
  }
];

export const DELIVERIES = [
  { id: 'to_psych', name: 'the Psych office', at: [-34, 10.2] },
  { id: 'to_sbpd', name: 'the S.B.P.D. plaza', at: [42, 8.6] },
  { id: 'to_tower', name: 'the West Beach lifeguard tower', at: [-50.5, -31.8] },
  { id: 'to_harbor', name: 'the Marina harbor office', at: [-80, -32.6] },
  { id: 'to_overlook', name: 'the Lighthouse overlook', at: [86, -5] },
  { id: 'to_surf', name: 'State St Surf Co.', at: [11, 9.4] }
];

const fmt = (ms) => {
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`;
};

function readTimes() {
  try {
    const t = JSON.parse(localStorage.getItem(KEY) || '{}');
    return t && typeof t === 'object' ? t : {};
  } catch (_) {
    return {};
  }
}
function writeTimes(t) {
  try {
    localStorage.setItem(KEY, JSON.stringify(t));
  } catch (_) {}
}

export function createChallenges({ scene, audio, settings, groundAt, onToast, onFinish }) {
  const times = readTimes();
  const st = { active: null };

  // Glowing rings: start markers for each run, and one moving ring for the current checkpoint/drop-off
  const ringGeo = new THREE.TorusGeometry(3.2, 0.18, 8, 36);
  const startMat = new THREE.MeshBasicMaterial({ color: '#f4c84a', transparent: true, opacity: 0.85 });
  const cpMat = new THREE.MeshBasicMaterial({ color: '#4fd1be', transparent: true, opacity: 0.9 });
  const dropMat = new THREE.MeshBasicMaterial({ color: '#ff7ac8', transparent: true, opacity: 0.9 });
  const startRings = RUNS.map((r) => {
    const m = new THREE.Mesh(ringGeo, startMat);
    m.position.set(r.start[0], groundAt(r.start[0], r.start[1]) + 3.3, r.start[1]);
    scene.add(m);
    return m;
  });
  const target = new THREE.Mesh(ringGeo, cpMat);
  target.visible = false;
  scene.add(target);
  // a tall beam over the target so it can be found from far away
  const beamMat = new THREE.MeshBasicMaterial({ color: '#4fd1be', transparent: true, opacity: 0.22, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 40, 8, 1, true), beamMat);
  beam.visible = false;
  scene.add(beam);

  const hud = document.getElementById('challengeHud');
  const hudName = document.getElementById('challengeName');
  const hudTime = document.getElementById('challengeTime');
  const hudStep = document.getElementById('challengeStep');

  function placeTarget(x, z, mat) {
    target.material = mat;
    beam.material.color.copy(mat.color);
    target.position.set(x, groundAt(x, z) + 3.3, z);
    beam.position.set(x, groundAt(x, z) + 20, z);
    target.visible = beam.visible = true;
  }

  function best(id) {
    return (times[id] || [])[0] ?? null;
  }

  function record(id, ms) {
    const list = (times[id] || []).concat(ms).sort((a, b) => a - b).slice(0, 5);
    times[id] = list;
    writeTimes(times);
    return list.indexOf(ms); // 0 = new best, -1 = not in the top 5
  }

  function startRun(run) {
    st.active = { kind: 'run', run, i: 0, ms: 0, name: run.name };
    placeTarget(...run.points[0], cpMat);
    hud.classList.remove('hidden');
    hudName.textContent = run.name.toUpperCase();
    audio.playClick();
    onToast(`🏁 ${run.name}: ${run.points.length} checkpoints. Best ${best(run.id) != null ? fmt(best(run.id)) : 'none yet'}.`);
  }

  function startDelivery(dest, limitS) {
    st.active = { kind: 'delivery', dest, ms: 0, limit: limitS * 1000, name: 'Smoothie delivery' };
    placeTarget(...dest.at, dropMat);
    hud.classList.remove('hidden');
    hudName.textContent = `SMOOTHIE → ${dest.name.toUpperCase()}`;
    onToast(`🥤 Get it to ${dest.name} in ${limitS} seconds, before it melts!`);
  }

  function stop() {
    st.active = null;
    target.visible = beam.visible = false;
    hud.classList.add('hidden');
  }

  function cancel(reason) {
    if (!st.active) return;
    onToast(reason);
    stop();
  }

  // pos: where the player (or the Blueberry) is; driving: in the car; inside: in a room
  function update(dt, { pos, driving, inside, elapsed }) {
    // spin the rings gently (static with Reduce Motion)
    const spin = settings.reduceMotion ? 0 : dt * 0.8;
    startRings.forEach((m) => {
      m.rotation.y += spin;
      m.visible = !st.active && !inside;
    });
    target.rotation.y += spin;
    beamMat.opacity = 0.18 + (settings.reduceMotion ? 0 : Math.sin(elapsed * 3) * 0.06);

    const a = st.active;
    if (!a) {
      // Driving through a start ring begins that run
      if (driving && !inside) {
        for (const r of RUNS) if (Math.hypot(pos.x - r.start[0], pos.z - r.start[1]) < 3.6) return startRun(r);
      }
      return;
    }
    if (inside && a.kind === 'run') return; // can't happen while driving, but be safe
    a.ms += dt * 1000;
    hudTime.textContent = fmt(a.ms);

    if (a.kind === 'run') {
      const [x, z] = a.run.points[a.i];
      hudStep.textContent = `CHECKPOINT ${a.i + 1} OF ${a.run.points.length}`;
      if (Math.hypot(pos.x - x, pos.z - z) < 4.2) {
        a.i++;
        audio.playClick();
        if (a.i >= a.run.points.length) {
          const place = record(a.run.id, a.ms);
          onFinish({ kind: 'run', name: a.run.name, time: fmt(a.ms), place, best: fmt(best(a.run.id)) });
          stop();
        } else placeTarget(...a.run.points[a.i], cpMat);
      }
    } else {
      const left = Math.max(0, a.limit - a.ms);
      hudStep.textContent = left > 0 ? `${Math.ceil(left / 1000)} S BEFORE IT MELTS` : 'MELTED. STILL DELIVER IT?';
      const [x, z] = a.dest.at;
      if (!inside && Math.hypot(pos.x - x, pos.z - z) < 3.4) {
        const onTime = a.ms <= a.limit;
        const place = onTime ? record(`deliv_${a.dest.id}`, a.ms) : -1;
        onFinish({ kind: 'delivery', name: `Smoothie to ${a.dest.name}`, time: fmt(a.ms), place, onTime, best: best(`deliv_${a.dest.id}`) != null ? fmt(best(`deliv_${a.dest.id}`)) : null });
        stop();
      }
    }
  }

  // Rows for the Best Times panel
  function table() {
    const rows = RUNS.map((r) => ({ name: r.name, times: (times[r.id] || []).map(fmt) }));
    DELIVERIES.forEach((d) => rows.push({ name: `Smoothie → ${d.name}`, times: (times[`deliv_${d.id}`] || []).map(fmt) }));
    return rows;
  }

  return {
    update,
    startRun,
    startDelivery,
    cancel,
    table,
    get active() {
      return st.active;
    },
    _times: times
  };
}
