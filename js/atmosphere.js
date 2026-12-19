// Time of day: a slow real-time clock that blends between four looks (Morning, Golden Afternoon,
// Sunset, Coastal Night) and drives sky, fog, sun/moon light, ocean colours, lamps, windows and headlights.
import * as THREE from 'three';

// Keyframes on a 24h clock. Values between keys are blended, so every hour has its own light.
const KEYS = [
  {
    hour: 8, name: 'MORNING', icon: '🌤️',
    zenith: '#5fa9da', horizon: '#d3e8ef', fog: '#c9e2ea', fogNear: 55, fogFar: 200,
    sun: '#fff3dc', sunI: 2.1, hemiSky: '#eef8fb', hemiGround: '#6b8a7a', hemiI: 1.35,
    shallow: '#3fc4c2', deep: '#14507a', cloud: '#ffffff', cover: 0.38,
    lamps: 0, windows: 0, head: 0, exposure: 1.02, night: 0
  },
  {
    hour: 15.5, name: 'GOLDEN AFTERNOON', icon: '☀️',
    zenith: '#4a9bd2', horizon: '#ecdfc2', fog: '#dfe0d2', fogNear: 60, fogFar: 210,
    sun: '#ffe2a8', sunI: 2.6, hemiSky: '#fff1d8', hemiGround: '#6f7a62', hemiI: 1.25,
    shallow: '#45c7bb', deep: '#155a82', cloud: '#fff6e6', cover: 0.42,
    lamps: 0, windows: 0, head: 0, exposure: 1.06, night: 0
  },
  {
    hour: 19.2, name: 'SUNSET', icon: '🌅',
    zenith: '#34507f', horizon: '#ff9a63', fog: '#e2987a', fogNear: 45, fogFar: 175,
    sun: '#ff9a5a', sunI: 1.9, hemiSky: '#ffcfa6', hemiGround: '#4a4458', hemiI: 1.0,
    shallow: '#4d8f98', deep: '#1d3a66', cloud: '#ffb48a', cover: 0.5,
    lamps: 1.1, windows: 0.7, head: 1.8, exposure: 1.1, night: 0.15
  },
  {
    hour: 23, name: 'COASTAL NIGHT', icon: '🌙',
    zenith: '#07122a', horizon: '#1f3556', fog: '#1a2b45', fogNear: 35, fogFar: 150,
    sun: '#9db7ff', sunI: 0.55, hemiSky: '#4b6a9a', hemiGround: '#141c27', hemiI: 0.6,
    shallow: '#1f5f75', deep: '#061a33', cloud: '#3b4c6d', cover: 0.35,
    lamps: 2.2, windows: 1.0, head: 4.5, exposure: 1.0, night: 1
  }
];
export const PRESETS = KEYS.map((k) => ({ hour: k.hour, name: k.name, icon: k.icon }));

const colorKeys = ['zenith', 'horizon', 'fog', 'sun', 'hemiSky', 'hemiGround', 'shallow', 'deep', 'cloud'];
const numKeys = ['fogNear', 'fogFar', 'sunI', 'hemiI', 'cover', 'lamps', 'windows', 'head', 'exposure', 'night'];
const parsed = KEYS.map((k) => {
  const o = { ...k };
  colorKeys.forEach((c) => (o[c] = new THREE.Color(k[c])));
  return o;
});

const wrap = (h) => ((h % 24) + 24) % 24;

// Blend the two keys around hour h.
function sample(h, out) {
  h = wrap(h);
  let a = parsed[parsed.length - 1];
  let b = parsed[0];
  let ha = a.hour - 24;
  let hb = b.hour;
  for (let i = 0; i < parsed.length; i++) {
    const k0 = parsed[i];
    const k1 = parsed[(i + 1) % parsed.length];
    const h0 = k0.hour;
    const h1 = i + 1 < parsed.length ? k1.hour : k1.hour + 24;
    if (h >= h0 && h < h1) {
      a = k0; b = k1; ha = h0; hb = h1;
      break;
    }
  }
  if (h < parsed[0].hour) {
    a = parsed[parsed.length - 1]; b = parsed[0]; ha = a.hour - 24; hb = b.hour;
  }
  const t = THREE.MathUtils.smoothstep(h, ha, hb);
  colorKeys.forEach((c) => out[c].copy(a[c]).lerp(b[c], t));
  numKeys.forEach((n) => (out[n] = a[n] + (b[n] - a[n]) * t));
  return out;
}

// Sun path: rises in the east (+x), arcs over the ocean side (-z), sets in the west (-x). Moon opposite.
function sunDirection(h, out) {
  const dayT = (wrap(h) - 6) / 14; // 6am..8pm
  const ang = dayT * Math.PI;
  out.set(Math.cos(ang), Math.sin(ang) * 0.85 + 0.05, -0.55).normalize();
  return out;
}

export function createAtmosphere({ scene, renderer, sunLight, hemiLight, sky, ocean, world, car }) {
  const env = {};
  colorKeys.forEach((c) => (env[c] = new THREE.Color()));
  const sunDir = new THREE.Vector3();
  const moonDir = new THREE.Vector3();
  scene.fog = new THREE.Fog('#c9e2ea', 55, 200);

  const state = {
    hour: 15.5,
    speed: 1 / 60, // game hours per real second: full day in 24 minutes
    target: null, // when jumping to a preset
    running: true
  };

  function apply() {
    sample(state.hour, env);
    sunDirection(state.hour, sunDir);
    moonDir.copy(sunDir).multiplyScalar(-1);
    moonDir.y = Math.abs(moonDir.y) * 0.8 + 0.25;
    moonDir.normalize();
    const nightLight = env.night > 0.5; // moon becomes the key light

    scene.fog.color.copy(env.fog);
    scene.fog.near = env.fogNear;
    scene.fog.far = env.fogFar;
    scene.background = null;
    renderer.toneMappingExposure = env.exposure;

    const keyDir = nightLight ? moonDir : sunDir;
    sunLight.position.copy(keyDir).multiplyScalar(60);
    sunLight.color.copy(env.sun);
    sunLight.intensity = env.sunI * Math.max(0.25, Math.min(1, keyDir.y * 2.2));
    hemiLight.color.copy(env.hemiSky);
    hemiLight.groundColor.copy(env.hemiGround);
    hemiLight.intensity = env.hemiI;

    if (sky) {
      const u = sky.material.uniforms;
      u.uZenith.value.copy(env.zenith);
      u.uHorizon.value.copy(env.horizon);
      u.uSunDir.value.copy(sunDir);
      u.uSunColor.value.copy(env.sun);
      u.uMoonDir.value.copy(moonDir);
      u.uNight.value = env.night;
      u.uCloudCover.value = env.cover;
      u.uCloudTint.value.copy(env.cloud);
    }
    if (ocean) {
      const u = ocean.material.uniforms;
      u.uShallow.value.copy(env.shallow);
      u.uDeep.value.copy(env.deep);
      u.uSky.value.copy(env.horizon).lerp(env.zenith, 0.35);
      u.uSunDir.value.copy(keyDir);
      u.uSunColor.value.copy(env.sun);
      u.uSunStrength.value = nightLight ? 0.45 : 1.0;
      u.uNight.value = env.night;
    }
    if (world && world.setLighting) world.setLighting({ lamps: env.lamps, windows: env.windows });
    if (car && car.userData.headBeam) {
      car.userData.headBeam.intensity = env.head;
      car.userData.headlightMat.emissiveIntensity = 0.35 + env.head * 0.35;
    }
  }

  function update(dt, cameraPos) {
    if (state.target !== null) {
      // fast-forward to the chosen preset (~2.5 s), always moving forward in time
      let diff = wrap(state.target - state.hour);
      const step = Math.max(dt * 6, diff * dt * 2.2);
      if (diff <= step || diff > 23.9) {
        state.hour = state.target;
        state.target = null;
      } else state.hour = wrap(state.hour + step);
    } else if (state.running) {
      state.hour = wrap(state.hour + dt * state.speed);
    }
    if (sky) {
      sky.material.uniforms.uTime.value += dt;
      if (cameraPos) sky.position.copy(cameraPos);
    }
    if (ocean) ocean.material.uniforms.uTime.value += dt;
    apply();
  }

  function periodName(h = state.hour) {
    h = wrap(h);
    if (h >= 5.5 && h < 11.5) return PRESETS[0];
    if (h >= 11.5 && h < 18) return PRESETS[1];
    if (h >= 18 && h < 21) return PRESETS[2];
    return PRESETS[3];
  }

  function clockLabel(h = state.hour) {
    h = wrap(h);
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    const ap = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12}:${String(mm).padStart(2, '0')} ${ap}`;
  }

  // Jump (smoothly) to the next preset after the current period.
  function nextPreset() {
    const cur = periodName();
    const i = PRESETS.findIndex((p) => p.name === cur.name);
    const next = PRESETS[(i + 1) % PRESETS.length];
    state.target = next.hour;
    return next;
  }

  function setHour(h, instant = true) {
    if (instant) {
      state.hour = wrap(h);
      state.target = null;
      apply();
    } else state.target = wrap(h);
  }

  apply();
  return { state, update, apply, nextPreset, setHour, periodName, clockLabel, env, sunDir };
}
