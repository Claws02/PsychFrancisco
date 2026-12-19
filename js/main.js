import * as THREE from 'three';
import { AudioEngine } from './audio.js';
import { EPISODES, selectedEpisodeId, rememberEpisode } from './episodes/index.js';
import { createCharacter, animateCharacter, createBlueberry, resetPose } from './characters.js';
import { buildSantaBarbaraWorld } from './world.js';
import { MiniMapRenderer } from './minimap.js';
import { createRenderer, applyQuality, watchContextLoss, installCrashHandler, watchVisibility } from './engine.js';
import { loadSettings, saveSettings, isTouchDevice, haptic } from './settings.js';
import { loadSave, writeSave, clearEpisode, emptySave } from './save.js';
import { createInput } from './input.js';
import { createMenus } from './menus.js';
import { CAST, castText } from './cast.js';
import { createAtmosphere } from './atmosphere.js';
import { createPostFX } from './postfx.js';
import { createVision } from './vision.js';
import { createSniffer } from './sniffer.js';
import { createNotebook } from './notebook.js';
import { createCorkboard } from './corkboard.js';
import { createInterrogation } from './interrogation.js';
import { createInteriors } from './interiors.js';
import { createChallenges, DELIVERIES } from './challenges.js';
import { createBanter } from './banter.js';
import { createVehicle } from './vehicle.js';
import { createRadio } from './radio.js';
import { createCityLife } from './citylife.js';
import { createMusic } from './music.js';
import { createAmbience } from './ambience.js';

// The case file to load: chosen in the title screen's filing cabinet (or ?ep=ep2), Episode 01 by default
const EPISODE_ID = selectedEpisodeId();
const EP = await import(`./episodes/${EPISODE_ID}.js`);
const { META, CLUES, DEDUCTIONS, PINEAPPLES, SUSPECTS, REVEAL_STEPS, TIMELINE, TIMELINE_EVENTS, ECHOES, ECHO_BOAT, MICRO_CLUES, SCENTS, SCENT_TRAILS, BONUS_DEDUCTIONS, INTERROGATIONS, REVEAL_STAGE } = EP;
const PINEAPPLE_TOTAL = 15; // 5 per episode, shown on the Psych office shelf
// Escape data before it joins an HTML string (all text is ours today; this keeps it safe if that changes).
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const settings = loadSettings();
installCrashHandler();

// ============================================
// THREE.JS SCENE SETUP
// ============================================
const canvas = document.querySelector('#scene');
const renderer = createRenderer(canvas);
if (!renderer) {
  // The fallback screen is showing; stop here instead of leaving a dead Start button.
  throw new Error('WebGL unavailable');
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.1, 280);
camera.position.set(-4, 9, -2);

// Lighting
const hemiLight = new THREE.HemisphereLight('#eef9f7', '#5f7b6e', 1.6);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff2cf', 2.4);
sunLight.position.set(-32, 42, 22);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -80;
sunLight.shadow.camera.right = 80;
sunLight.shadow.camera.top = 80;
sunLight.shadow.camera.bottom = -80;
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 160;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
let quality = applyQuality(renderer, sunLight, settings.quality);

// Build Santa Barbara World
const world = buildSantaBarbaraWorld(scene, CLUES, PINEAPPLES, { quality: settings.quality });
const audio = new AudioEngine();
const minimap = new MiniMapRenderer(
  document.getElementById('minimapCanvas'),
  document.getElementById('fullMapCanvas')
);

// ============================================
// CHARACTERS, NPCs & THE BLUEBERRY
// ============================================
const shawnMesh = createCharacter({
  shirt: '#4d8a69',
  jacket: '#5f7682',
  pants: '#364d63',
  skin: '#dfb08c',
  hair: '#3a2920',
  shoes: '#f0ece1'
});
shawnMesh.position.set(-4, 0, -26.6);
scene.add(shawnMesh);

const gusMesh = createCharacter({
  shirt: '#dbe8f0',
  tie: '#b83c3c',
  pants: '#28333d',
  skin: '#7a4b32',
  hair: '#1a1513',
  shoes: '#1a1a1a'
});
gusMesh.position.set(-6.6, 0, -27.4);
scene.add(gusMesh);

const car = createBlueberry();
car.position.set(-1.5, 0.02, -17.5);
car.rotation.y = Math.PI / 2;
scene.add(car);

// 6 Key Santa Barbara NPCs
const NPCS = [
  {
    id: 'vick',
    name: CAST.vick.name,
    role: CAST.vick.role,
    avatar: CAST.vick.avatar,
    room: 'sbpd',
    x: 5.6,
    z: 0.4,
    rotY: -0.6,
    mesh: createCharacter({ shirt: '#f0f0f0', jacket: '#23364a', pants: '#1e2c3a', skin: '#e5b899', hair: '#d8b46a' })
  },
  {
    id: 'lassie',
    name: CAST.lassie.name,
    role: CAST.lassie.role,
    avatar: CAST.lassie.avatar,
    room: 'sbpd',
    x: -6.7,
    z: 2.3,
    rotY: 1.2,
    mesh: createCharacter({ shirt: '#eef2f5', jacket: '#2c3640', tie: '#8a2c2c', pants: '#252e36', skin: '#e0b090', hair: '#2a221d' })
  },
  {
    id: 'juliet',
    name: CAST.juliet.name,
    role: CAST.juliet.role,
    avatar: CAST.juliet.avatar,
    room: 'sbpd',
    x: 2.6,
    z: 1.8,
    rotY: -1.1,
    mesh: createCharacter({ shirt: '#f5dce0', jacket: '#3b4c5e', pants: '#273542', skin: '#e8bca0', hair: '#e2c06e' })
  }
];
// This episode's suspects and witnesses (from the episode file)
EP.NPCS.forEach((n) => {
  const c = CAST[n.id];
  NPCS.push({ id: n.id, name: c.name, role: c.role, avatar: c.avatar, x: n.x, z: n.z, rotY: n.rotY, room: n.room || null, mesh: createCharacter(n.look) });
});

// Interiors: Psych office, S.B.P.D. bullpen + interrogation room, Harbor Breeze Cafe (own scenes)
const interiors = createInteriors({ quality: settings.quality });
const roomOf = (id) => (id ? interiors.rooms[id] : null);

NPCS.forEach((n) => {
  n.room = n.room || null;
  n.mesh.position.set(n.x, n.room ? 0 : world.heightAt(n.x, n.z), n.z);
  n.mesh.rotation.y = n.rotY;
  (n.room ? roomOf(n.room).scene : scene).add(n.mesh);
});
// A barista behind the cafe counter (set dressing)
{
  const barista = createCharacter({ shirt: '#ef765e', pants: '#2b3947', skin: '#c98e68', hair: '#2a1d17' });
  barista.position.set(-1.0, 0, -2.9);
  interiors.rooms.cafe.scene.add(barista);
  interiors.rooms.cafe.barista = barista;
}

// Time of day (sky, sun/moon, fog, ocean, lamps, windows, headlights) and post-processing
const atmosphere = createAtmosphere({ scene, renderer, sunLight, hemiLight, sky: world.sky, ocean: world.ocean, world, car });
const postfx = createPostFX(renderer, scene, camera);
postfx.configure(quality);

// Shawn's Vision, Gus's Sniffer and the Case Notebook (phase 3)
const notebook = createNotebook({
  data: { events: TIMELINE_EVENTS, timeline: TIMELINE, clues: CLUES, trails: SCENT_TRAILS, scents: SCENTS },
  onClose: () => document.getElementById('visionOverlay').classList.add('hidden')
});
const vision = createVision({
  scene,
  camera,
  renderer,
  postfx,
  audio,
  settings,
  data: { echoes: ECHOES, boat: ECHO_BOAT, microClues: MICRO_CLUES, timeline: TIMELINE, events: TIMELINE_EVENTS, groundAt: world.heightAt },
  onInspect: (hit) => {
    if (hit.kind === 'micro') {
      const m = hit.ref;
      state.microFound.add(m.id);
      showToast(`📸 SNAPPED · ${m.name.toUpperCase()}`);
      haptic(settings, 15);
      openDialogue({ speaker: CAST.shawn.short, role: CAST.shawn.role, avatar: CAST.shawn.avatar, text: m.fact });
      saveGame();
    } else if (hit.kind === 'clue') {
      const c = CLUES.find((x) => x.id === hit.id);
      if (!c) return;
      if (state.foundClues.has(c.id)) {
        vision.queueSnap(hit.clientX, hit.clientY, c.name, { kind: 'clue', id: c.id, fact: c.fact });
        audio.playCamera();
        showToast(`📸 RE-SHOT · ${c.name.toUpperCase()}`);
      } else showToast('That one needs a closer look. Walk up and press E.');
    }
  }
});
const sniffer = createSniffer({ scene, data: { trails: SCENT_TRAILS, scents: SCENTS, groundAt: world.heightAt } });

// Blueberry time trials + smoothie deliveries, and partner banter
const challenges = createChallenges({
  scene,
  audio,
  settings,
  groundAt: world.heightAt,
  onToast: (m) => showToast(m),
  onFinish: (r) => {
    audio.playClueFound();
    const rank = r.place === 0 ? 'New best time!' : r.place > 0 ? `That’s #${r.place + 1} on your best times.` : '';
    const text =
      r.kind === 'delivery' && !r.onTime
        ? `${r.time}. It’s basically soup now, {shawn}. They still tipped us a dollar.`
        : `${r.name}: ${r.time}. ${rank}${r.best ? ` Best: ${r.best}.` : ''}`;
    openDialogue({ speaker: CAST.gus.short, role: CAST.gus.role, avatar: CAST.gus.avatar, text: castText(text) });
  }
});
const banter = createBanter({ settings });
const vehicle = createVehicle({ scene, car, quality: settings.quality, settings, groundAt: world.heightAt, isBlocked: (x, z, r) => world.isBlocked(x, z, r) });
const radio = createRadio(audio);
const city = createCityLife({ scene, quality: settings.quality, settings, groundAt: world.heightAt });
// Adaptive score + ambience; the score starts once audio is unlocked by the first tap or key
const music = createMusic(audio);
const ambience = createAmbience(audio);
audio.onReady = () => music.start();
if (audio.ctx) music.start();
// Which mood the score should be in right now
function musicMood() {
  if (!state.started) return 'title';
  if (state.cinematic || !document.getElementById('revealOverlay').classList.contains('hidden')) return 'reveal';
  if (interrogation.isOpen) return 'interrogation';
  if (state.visionActive || state.snifferActive || ['boardOverlay', 'visionOverlay'].some((id) => !document.getElementById(id).classList.contains('hidden'))) return 'focus';
  if (state.driving) return 'cruise';
  return 'explore';
}
// clue props are tappable in Vision too (a quick photo of something you already found)
CLUES.forEach((c) => {
  const entry = world.animated.clueProps.get(c.id);
  if (entry) entry.group.userData.clueId = c.id;
});

// World point -> screen point (for Polaroids of clues found with E)
const _proj = new THREE.Vector3();
function toScreen(x, y, z) {
  _proj.set(x, y, z).project(camera);
  return { x: (_proj.x * 0.5 + 0.5) * window.innerWidth, y: (-_proj.y * 0.5 + 0.5) * window.innerHeight, onScreen: _proj.z < 1 && Math.abs(_proj.x) < 1.1 && Math.abs(_proj.y) < 1.1 };
}

function updateTimeLabel() {
  const p = atmosphere.periodName();
  const btn = document.getElementById('timeBtn');
  const label = `${p.icon} ${atmosphere.clockLabel()}`;
  if (btn.dataset.label !== label) {
    btn.dataset.label = label;
    btn.textContent = label;
    btn.title = `${p.name} · press T to skip ahead`;
  }
}

// ============================================
// PARTICLE SYSTEM (Dust, Sparkles, Confetti)
// ============================================
const particles = [];
const particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

function spawnBurst(pos, color = '#f4c84a', count = 16, speed = 4.2) {
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(
      particleGeo,
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
    );
    m.position.copy(pos).add(new THREE.Vector3(0, 0.6, 0));
    const a = Math.random() * Math.PI * 2;
    const sp = speed * (0.4 + Math.random() * 0.8);
    scene.add(m);
    particles.push({
      mesh: m,
      vel: new THREE.Vector3(Math.cos(a) * sp, 1.8 + Math.random() * 3.0, Math.sin(a) * sp),
      life: 0.75 + Math.random() * 0.45
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      p.mesh.material.dispose();
      particles.splice(i, 1);
      continue;
    }
    p.vel.y -= 7.5 * dt;
    p.mesh.position.addScaledVector(p.vel, dt);
    p.mesh.rotation.x += 5 * dt;
    p.mesh.rotation.y += 4 * dt;
    p.mesh.material.opacity = Math.min(1, p.life * 1.4);
  }
}

// ============================================
// GAME STATE
// ============================================
const state = {
  started: false,
  paused: false,
  inside: null, // id of the room the player is in, or null outdoors
  door: null, // active door fade { phase, t, target }
  microFound: new Set(),
  bonusSolved: new Set(),
  liesCaught: new Set(),
  wrongPresents: 0,
  cinematic: null, // { pos: Vector3, look: Vector3 } camera override for the reveal
  activeChar: 'shawn', // 'shawn' | 'gus'
  driving: false,
  carSpeed: 0,
  carSteer: 0,
  visionActive: false,
  snifferActive: false,
  foundClues: new Set(),
  foundPineapples: new Set(),
  solvedDeductions: new Set(),
  selectedBoardClues: [],
  caseSolved: false,
  revealStep: 0,
  revealMistakes: 0,
  memoryIndex: 0,
  dialogueQueue: [],
  dialogueOpen: false,
  nearby: null,
  camYaw: 0,
  camPitch: 0.36,
  camDist: 10.5,
  stepTimer: 0
};

function saveGame() {
  const save = loadSave() || emptySave();
  save.currentEpisode = EPISODE_ID;
  save.episodes[EPISODE_ID] = {
    foundClues: [...state.foundClues],
    solvedDeductions: [...state.solvedDeductions],
    caseSolved: state.caseSolved,
    microFound: [...state.microFound],
    notebook: notebook.toJSON(),
    bonusSolved: [...state.bonusSolved],
    liesCaught: [...state.liesCaught],
    wrongPresents: state.wrongPresents,
    board: corkboard.toJSON(),
    timeHour: atmosphere.state.hour,
    rank: state.rank || null
  };
  save.global.pineapples = [...state.foundPineapples];
  save.global.activeChar = state.activeChar;
  writeSave(save);
}

function loadGame() {
  const save = loadSave();
  if (!save) return false;
  const ep = save.episodes[EPISODE_ID] || {};
  state.foundClues = new Set((ep.foundClues || []).filter((id) => CLUES.some((c) => c.id === id)));
  state.solvedDeductions = new Set((ep.solvedDeductions || []).filter((id) => DEDUCTIONS.some((d) => d.id === id)));
  state.caseSolved = !!ep.caseSolved;
  state.rank = typeof ep.rank === 'string' ? ep.rank : null;
  state.microFound = new Set((ep.microFound || []).filter((id) => MICRO_CLUES.some((m) => m.id === id)));
  vision.setFound([...state.microFound]);
  notebook.load(ep.notebook);
  sniffer.setFollowed([...notebook.nb.trails]);
  state.bonusSolved = new Set((ep.bonusSolved || []).filter((id) => BONUS_DEDUCTIONS.some((d) => d.id === id)));
  const allStatements = Object.values(INTERROGATIONS).flatMap((x) => x.statements.map((st) => st.id));
  state.liesCaught = new Set((ep.liesCaught || []).filter((id) => allStatements.includes(id)));
  state.wrongPresents = Number.isInteger(ep.wrongPresents) ? Math.max(0, ep.wrongPresents) : 0;
  interrogation.setCaught([...state.liesCaught]);
  corkboard.load(ep.board);
  state.foundPineapples = new Set(save.global.pineapples);
  state.activeChar = save.global.activeChar;
  if (typeof ep.timeHour === 'number') atmosphere.setHour(ep.timeHour);
  syncWorldCollectibles();
  return true;
}

// Pineapples found in this episode (the set holds every episode's finds for the shelf)
function epPineapples() {
  return PINEAPPLES.filter((p) => state.foundPineapples.has(p.id)).length;
}

function syncWorldCollectibles() {
  CLUES.forEach((c) => {
    const entry = world.animated.clueProps.get(c.id);
    if (entry) entry.found = state.foundClues.has(c.id);
  });
  PINEAPPLES.forEach((p) => {
    const entry = world.animated.pineappleProps.get(p.id);
    if (entry) entry.collected = state.foundPineapples.has(p.id);
  });
}

// ============================================
// UI HELPERS & HUD UPDATES
// ============================================
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function updateCharacterUI() {
  const isShawn = state.activeChar === 'shawn';
  const portrait = document.getElementById('portrait');
  const who = isShawn ? CAST.shawn : CAST.gus;
  portrait.textContent = who.avatar;
  portrait.classList.toggle('gus', !isShawn);
  document.getElementById('characterName').textContent = who.name;
  document.getElementById('characterTrait').textContent = who.trait;
  const mobSwitch = document.getElementById('mobSwitch');
  if (mobSwitch) mobSwitch.textContent = isShawn ? CAST.gus.avatar : CAST.shawn.avatar;
  const mobAbility = document.getElementById('mobAbility');
  if (mobAbility) {
    mobAbility.textContent = isShawn ? '◉' : '👃';
    mobAbility.classList.toggle('active-ability', isShawn ? state.visionActive : state.snifferActive);
  }

  const vBtn = document.getElementById('visionBtn');
  vBtn.classList.toggle('gus-mode', !isShawn);
  const active = isShawn ? state.visionActive : state.snifferActive;
  vBtn.classList.toggle('active-ability', active);
  document.getElementById('abilityIcon').textContent = isShawn ? '◉' : '👃';
  document.getElementById('abilityTitle').textContent = isShawn ? "SHAWN'S VISION" : 'SUPER SNIFFER';
  document.getElementById('abilitySub').innerHTML = isShawn
    ? 'SCAN 3D SCENE <kbd>V</kbd>'
    : 'TRACK SCENTS <kbd>V</kbd>';
  document.getElementById('abilityState').textContent = active ? 'ACTIVE' : 'READY';

  document.getElementById('visionFx').classList.toggle('hidden', !state.visionActive);
  document.getElementById('snifferFx').classList.toggle('hidden', !state.snifferActive);
}

function updateHUD() {
  const clueCount = state.foundClues.size;
  const dedCount = state.solvedDeductions.size;
  const pineCount = epPineapples();

  document.getElementById('progressText').textContent = `${clueCount} / ${CLUES.length} clues`;
  document.getElementById('deductionText').textContent = `${dedCount} / ${DEDUCTIONS.length} deductions`;
  document.getElementById('pineappleCount').textContent = `${pineCount} / ${PINEAPPLES.length}`;

  const totalPct = ((clueCount + dedCount * 2) / (CLUES.length + DEDUCTIONS.length * 2)) * 100;
  document.getElementById('progressFill').style.width = `${Math.min(100, totalPct)}%`;

  const boardBtn = document.getElementById('boardBtn');
  boardBtn.classList.toggle('pulse', clueCount >= 2 && dedCount < DEDUCTIONS.length);

  const titleEl = document.getElementById('objectiveTitle');
  const textEl = document.getElementById('objectiveText');
  if (state.caseSolved) {
    titleEl.textContent = 'Free Roam: Santa Barbara';
    textEl.textContent =
      pineCount < PINEAPPLES.length
        ? `Case closed! Cruise the Blueberry in sunset mode and find the remaining ${PINEAPPLES.length - pineCount} hidden Golden Pineapples.`
        : 'Master Detective! You solved the case AND found all 5 Golden Pineapples!';
  } else if (dedCount === DEDUCTIONS.length) {
    titleEl.textContent = 'Deliver the Psychic Reveal!';
    textEl.textContent = 'All 3 deductions solved! Drive to S.B.P.D. and talk to Chief Vick (or press B) to expose the culprit!';
  } else if (clueCount >= 6) {
    titleEl.textContent = 'Connect the Evidence (B)';
    textEl.textContent = 'You found every clue in Santa Barbara! Open the Evidence Board (B) and link the pairs with red string.';
  } else if (clueCount >= 3) {
    titleEl.textContent = 'Expand Across Santa Barbara';
    textEl.textContent = 'Check Harbor Breeze Cafe, the sandy beach under the pier, and the S.B.P.D. courtyard for the remaining clues.';
  } else {
    titleEl.textContent = 'Investigate Stearns Wharf';
    textEl.textContent = 'Drive the Blueberry or walk onto the pier. Use Shawn’s Vision (V) or Gus’s Super Sniffer (V) to spot clues!';
  }

  document.getElementById('modeLabel').textContent = state.driving ? 'DRIVING' : 'ON FOOT';
  document.body.classList.toggle('is-driving', state.driving);
  document.getElementById('hornHintPill').classList.toggle('hidden', !state.driving);

  updateCharacterUI();
}

function updateDistrictTag(pos) {
  if (state.inside) {
    document.getElementById('districtTag').textContent = roomOf(state.inside).name.toUpperCase();
    return;
  }
  let district = 'DOWNTOWN SANTA BARBARA';
  if (Math.hypot(pos.x - 88, pos.z - 2) < 16) district = 'LIGHTHOUSE OVERLOOK';
  else if (pos.x < -62 && pos.z < -33) district = 'SANTA BARBARA MARINA';
  else if (pos.x < -40 && pos.z < -27) district = 'WEST BEACH';
  else
  if (pos.z < -34 && Math.abs(pos.x) < 10) district = 'STEARNS WHARF PIER';
  else if (pos.z < -28 && pos.x < -14 && pos.x > -34) district = 'HARBOR BREEZE CAFE';
  else if (pos.z < -28) district = 'SANTA BARBARA BEACH';
  else if (pos.x < -24 && pos.z > -8 && pos.z < 14) district = 'PSYCH AGENCY';
  else if (pos.x > 30 && pos.z > -12 && pos.z < 14) district = 'S.B.P.D. HEADQUARTERS';
  else if (Math.abs(pos.z + 22) < 6) district = 'CABRILLO BLVD';
  else if (Math.abs(pos.z - 14) < 6) district = 'STATE STREET';
  document.getElementById('districtTag').textContent = district;
}

// ============================================
// DIALOGUE SYSTEM
// ============================================
function openDialogue(lines) {
  if (!Array.isArray(lines)) lines = [lines];
  state.dialogueQueue = lines.map((l) => ({
    speaker: l.speaker || 'SHAWN',
    role: l.role || '',
    avatar: l.avatar || (l.speaker ? l.speaker[0] : 'S'),
    text: l.text
  }));
  state.dialogueOpen = true;
  renderDialogue();
  document.getElementById('dialogue').classList.remove('hidden');
}

function renderDialogue() {
  const d = state.dialogueQueue[0];
  document.getElementById('speaker').textContent = d.speaker;
  document.getElementById('speakerRole').textContent = d.role;
  document.getElementById('dialogueAvatar').textContent = d.avatar;
  document.getElementById('dialogueText').textContent = d.text;
  document.getElementById('dialoguePage').textContent = `1 / ${state.dialogueQueue.length}`;
  audio.playDialogueBlip(d.speaker);
}

function nextDialogue() {
  if (!state.dialogueOpen) return;
  audio.playClick();
  state.dialogueQueue.shift();
  if (state.dialogueQueue.length > 0) {
    renderDialogue();
  } else {
    state.dialogueOpen = false;
    document.getElementById('dialogue').classList.add('hidden');
  }
}

// ============================================
// EVIDENCE CORKBOARD (B)
// ============================================
const cardIdOfClue = (id) => `clue:${id}`;
const CORE = DEDUCTIONS.map((d) => ({ ...d, cards: d.pair.map(cardIdOfClue) }));
const BONUS = BONUS_DEDUCTIONS.map((d) => ({ ...d, cards: d.pair, bonus: true }));
const sameCards = (d, a, b) => (d.cards[0] === a && d.cards[1] === b) || (d.cards[0] === b && d.cards[1] === a);
const photoOf = (id) => (notebook.nb.photos.find((p) => p.id === id) || {}).img || '';

// Everything you've uncovered, as cards (used by the corkboard and the interrogation evidence picker)
function evidenceCards({ withSuspects = false } = {}) {
  const out = [];
  if (withSuspects) {
    META.suspects.forEach((id) => out.push({ id: `suspect:${id}`, kind: 'suspect', title: CAST[id].name, sub: CAST[id].role, avatar: CAST[id].avatar }));
  }
  CLUES.filter((c) => state.foundClues.has(c.id)).forEach((c) => out.push({ id: cardIdOfClue(c.id), kind: 'clue', title: c.name, sub: c.location, img: photoOf(c.id) }));
  MICRO_CLUES.filter((m) => state.microFound.has(m.id)).forEach((m) => out.push({ id: `micro:${m.id}`, kind: 'micro', title: m.name, img: photoOf(m.id) }));
  TIMELINE_EVENTS.forEach((ev, i) => {
    if (!notebook.nb.learnedEvents.has(i)) return;
    out.push({ id: `event:${i}`, kind: 'event', title: vision.clockLabel(ev.t).replace(/:\d\d (AM|PM)$/, ' $1'), sub: ev.label });
  });
  SCENT_TRAILS.filter((t) => notebook.nb.trails.has(t.id)).forEach((t) => out.push({ id: `trail:${t.id}`, kind: 'trail', title: SCENTS[t.scent].label, sub: `led to ${t.endLabel}`, dot: SCENTS[t.scent].color }));
  return out;
}

const corkboard = createCorkboard({
  root: document.getElementById('corkboard'),
  onConnect: (a, b) => {
    const core = CORE.find((d) => sameCards(d, a, b));
    const bonus = BONUS.find((d) => sameCards(d, a, b));
    const hit = core || bonus;
    if (!hit) {
      audio.playError();
      showToast('Gus: “Those two don’t connect, Shawn.” Try another pair.');
      return null;
    }
    const set = core ? state.solvedDeductions : state.bonusSolved;
    if (!set.has(hit.id)) {
      set.add(hit.id);
      audio.playSting ? audio.playSting('deduction') : audio.playDeductionSolved();
      haptic(settings, 30);
      showToast(`🧵 RED STRING · ${hit.title}${hit.bonus ? ' (BONUS)' : ''}`);
      saveGame();
      updateHUD();
      renderBoardSide();
    }
    return hit;
  },
  onSelect: (card) => {
    document.getElementById('corkHint').textContent = card ? `“${card.title}” picked. Tap a second card to connect it.` : 'Drag a card onto another to test a theory, or tap two cards.';
  }
});
document.getElementById('corkZoomIn').onclick = () => corkboard.zoom(1.2);
document.getElementById('corkZoomOut').onclick = () => corkboard.zoom(1 / 1.2);
document.getElementById('corkFit').onclick = () => corkboard.fit();

function renderBoardSide() {
  const dedEl = document.getElementById('deductionsList');
  dedEl.innerHTML = '';
  [...CORE, ...BONUS].forEach((d) => {
    const solved = d.bonus ? state.bonusSolved.has(d.id) : state.solvedDeductions.has(d.id);
    const div = document.createElement('div');
    div.className = `deduction-item${solved ? ' solved' : ''}${d.bonus ? ' bonus' : ''}`;
    const strong = document.createElement('strong');
    strong.textContent = `${solved ? '✓' : '○'} ${d.title}${d.bonus ? ' · BONUS' : ''}`;
    const p = document.createElement('p');
    p.textContent = solved ? d.summary : d.bonus ? 'Optional: raises your detective rank.' : 'Connect two matching cards with red string.';
    div.append(strong, p);
    dedEl.appendChild(div);
  });
  document.getElementById('boardStat').textContent = `${state.solvedDeductions.size} / ${DEDUCTIONS.length} core · ${state.bonusSolved.size} bonus`;
  document.getElementById('btnStartReveal').classList.toggle('hidden', !(state.solvedDeductions.size === DEDUCTIONS.length && !state.caseSolved));
}

function renderBoard() {
  corkboard.setCards(evidenceCards({ withSuspects: true }));
  const solved = [...CORE.filter((d) => state.solvedDeductions.has(d.id)), ...BONUS.filter((d) => state.bonusSolved.has(d.id))];
  corkboard.setSolved(solved.map((d) => ({ a: d.cards[0], b: d.cards[1], deduction: d })));
  corkboard.render();
  renderBoardSide();
}

// ============================================
// INTERROGATIONS
// ============================================
const interrogation = createInterrogation({
  scene,
  camera,
  audio,
  settings,
  getEvidence: () => evidenceCards(),
  getActiveChar: () => state.activeChar,
  getHero: () => (state.driving ? null : getActiveActor()),
  onCaught: (statement) => {
    state.liesCaught.add(statement.id);
    haptic(settings, 40);
    showToast(`🎯 LIE CAUGHT · ${statement.id.startsWith('v_') ? 'Victor' : statement.id.startsWith('m_') ? 'Marina' : 'Sal'} cracked`);
    saveGame();
  },
  onWrong: () => {
    state.wrongPresents++;
    saveGame();
  },
  onEnd: (r) => {
    returnBorrowed();
    if (r.reason === 'clammed') showToast('They clammed up. Find more evidence and try again.');
    updateHUD();
  }
});

// ============================================
// PSYCHIC REVEAL (theatrical, with camera cuts) + DETECTIVE RANK
// ============================================
const _cinePos = new THREE.Vector3();
const _cineLook = new THREE.Vector3();
function cutTo(shotIndex) {
  const sh = REVEAL_STAGE.shots[shotIndex % REVEAL_STAGE.shots.length];
  _cinePos.set(...sh.pos);
  _cineLook.set(...sh.look);
  state.cinematic = { pos: _cinePos, look: _cineLook, snap: !settings.reduceMotion };
}

function placeMesh(mesh, [x, z, yaw]) {
  mesh.position.set(x, 0, z);
  mesh.rotation.y = yaw;
  resetPose(mesh);
}
// The reveal plays in the S.B.P.D. bullpen: step inside (no fade), bring Victor in, place everyone.
function stageReveal() {
  if (state.driving) {
    state.driving = false;
    state.carSpeed = 0;
    audio.stopEngine();
    shawnMesh.visible = gusMesh.visible = true;
  }
  moveInside(REVEAL_STAGE.room);
  const room = roomOf(REVEAL_STAGE.room);
  const C = REVEAL_STAGE.cast;
  placeMesh(shawnMesh, C.shawn);
  placeMesh(gusMesh, C.gus);
  NPCS.forEach((n) => {
    const spot = n.id === META.culprit ? C.culprit : C[n.id];
    if (!spot) return;
    if (!n.room) borrowNpc(n, room);
    placeMesh(n.mesh, spot);
  });
}
// Put the officers back at their desks and Victor back outside once the reveal is over.
function unstageReveal() {
  NPCS.forEach((n) => {
    if (n.room) placeMesh(n.mesh, [n.x, n.z, n.rotY]);
  });
  returnBorrowed();
}

function psychicPose(on) {
  const u = shawnMesh.userData;
  if (!u || !u.rightArm) return;
  u.rightArm.rotation.x = on ? -2.6 : 0;
  u.rightArm.rotation.z = on ? 0.5 : 0;
}

function startPsychicReveal() {
  closeAllModals();
  if (challenges.active) challenges.cancel('Challenge paused for the big reveal.');
  banter.hide();
  vision.deactivate();
  sniffer.setActive(false);
  state.visionActive = state.snifferActive = false;
  stageReveal();
  state.revealStep = 0;
  state.revealMistakes = 0;
  cutTo(0);
  audio.playSting ? audio.playSting('reveal') : audio.playVisionToggle(true, false);
  renderRevealStep();
  document.getElementById('revealOverlay').classList.remove('hidden');
  document.body.classList.add('in-reveal');
  setTimeout(() => state.revealStep === 0 && cutTo(1), settings.reduceMotion ? 0 : 1300);
}

function renderRevealStep() {
  const step = REVEAL_STEPS[state.revealStep];
  document.getElementById('revealStepLabel').textContent = `STEP ${state.revealStep + 1} OF ${REVEAL_STEPS.length}`;
  document.getElementById('revealSpeaker').textContent = step.speaker;
  document.getElementById('revealPrompt').textContent = step.prompt;
  const fb = document.getElementById('revealFeedback');
  fb.classList.add('hidden');
  fb.classList.remove('good');
  psychicPose(false);
  const choicesEl = document.getElementById('revealChoices');
  choicesEl.innerHTML = '';
  step.choices.forEach((ch) => {
    const btn = document.createElement('button');
    btn.className = 'reveal-choice-btn';
    btn.textContent = ch.text;
    btn.onclick = () => {
      fb.textContent = ch.feedback;
      fb.classList.remove('hidden');
      if (ch.correct) {
        fb.classList.add('good');
        cutTo(2); // Shawn, hand to temple
        psychicPose(true);
        postfx.fx.flash = settings.reduceMotion ? 0 : 0.5;
        audio.playSting ? audio.playSting('caught') : audio.playDeductionSolved();
        choicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
        setTimeout(() => {
          state.revealStep++;
          if (state.revealStep >= REVEAL_STEPS.length) {
            cutTo(3);
            setTimeout(finishCase, settings.reduceMotion ? 200 : 1400);
          } else {
            cutTo(state.revealStep % 2 ? 1 : 0);
            renderRevealStep();
          }
        }, 2100);
      } else {
        state.revealMistakes++;
        audio.playError();
      }
    };
    choicesEl.appendChild(btn);
  });
}

// Detective rank: evidence thoroughness 40%, interrogation accuracy 30%, reveal accuracy 20%, pineapples 10%.
function computeRank(r) {
  const thorough = (r.clues / r.cluesTotal) * 0.4 + (r.micro / r.microTotal) * 0.2 + (r.events / r.eventsTotal) * 0.15 + (r.trails / r.trailsTotal) * 0.1 + (r.bonus / r.bonusTotal) * 0.15;
  const interro = r.liesTotal ? Math.max(0, r.lies / r.liesTotal - r.wrong * 0.06) : 1;
  const reveal = Math.max(0, 1 - r.mistakes * 0.25);
  const pine = r.pineapples / r.pineTotal;
  const score = Math.round((thorough * 0.4 + interro * 0.3 + reveal * 0.2 + pine * 0.1) * 100);
  const rank = score >= 95 ? 'S+' : score >= 85 ? 'S' : score >= 72 ? 'A' : score >= 58 ? 'B' : 'C';
  return { score, rank, parts: { thorough, interro, reveal, pine } };
}

function finishCase() {
  unstageReveal();
  document.getElementById('revealOverlay').classList.add('hidden');
  document.body.classList.remove('in-reveal');
  state.cinematic = null;
  psychicPose(false);
  state.caseSolved = true;
  saveGame();
  updateHUD();
  audio.playVictory();
  spawnBurst(getActiveActor().position, '#f4c84a', 40, 7);
  spawnBurst(getActiveActor().position, '#4fd1be', 30, 6);

  const liesTotal = Object.values(INTERROGATIONS).reduce((n, x) => n + x.statements.filter((st) => st.lie).length, 0);
  const res = computeRank({
    clues: state.foundClues.size, cluesTotal: CLUES.length,
    micro: state.microFound.size, microTotal: MICRO_CLUES.length,
    events: notebook.nb.learnedEvents.size, eventsTotal: TIMELINE_EVENTS.length,
    trails: notebook.nb.trails.size, trailsTotal: SCENT_TRAILS.length,
    bonus: state.bonusSolved.size, bonusTotal: BONUS_DEDUCTIONS.length,
    lies: state.liesCaught.size, liesTotal, wrong: state.wrongPresents,
    mistakes: state.revealMistakes,
    pineapples: epPineapples(), pineTotal: PINEAPPLES.length
  });

  document.getElementById('vGrade').textContent = res.rank;
  state.rank = res.rank;
  saveGame();
  document.getElementById('vClues').textContent = `${state.foundClues.size} / ${CLUES.length}`;
  document.getElementById('vPineapples').textContent = `${epPineapples()} / ${PINEAPPLES.length}`;
  document.getElementById('vAccuracy').textContent = `${state.liesCaught.size} / ${liesTotal}`;
  document.getElementById('victorySummary').textContent =
    `${META.victory} Detective score ${res.score}/100.`;
  const bd = document.getElementById('rankBreakdown');
  bd.innerHTML = '';
  [
    ['Evidence thoroughness', res.parts.thorough, '40%'],
    ['Interrogation accuracy', res.parts.interro, '30%'],
    ['Reveal accuracy', res.parts.reveal, '20%'],
    ['Golden pineapples', res.parts.pine, '10%']
  ].forEach(([label, v, w]) => {
    const row = document.createElement('div');
    row.className = 'rank-row';
    const l = document.createElement('span');
    l.textContent = `${label} (${w})`;
    const bar = document.createElement('div');
    bar.className = 'rank-bar';
    const fill = document.createElement('i');
    fill.style.width = `${Math.round(v * 100)}%`;
    bar.appendChild(fill);
    const n = document.createElement('b');
    n.textContent = `${Math.round(v * 100)}%`;
    row.append(l, bar, n);
    bd.appendChild(row);
  });
  document.getElementById('victoryOverlay').classList.remove('hidden');
}

// ============================================
// CASE NOTEBOOK (R)
// ============================================
function renderMemoryLog() {
  notebook.render();
}

// ============================================
// INTERACTIONS
// ============================================
// Collision and ground height for wherever the player is (outdoors or inside a room)
function blocked(x, z, r) {
  const room = roomOf(state.inside);
  return room ? room.isBlocked(x, z, r) : world.isBlocked(x, z, r);
}
function groundY(x, z) {
  return state.inside ? 0 : world.heightAt(x, z);
}

// ============================================
// DOORS & INTERIORS
// ============================================
// Move the pair into a room (no fade). Used by the door fade and by the reveal.
function moveInside(id) {
  const room = roomOf(id);
  if (!room) return;
  state.inside = id;
  vision.deactivate();
  sniffer.setActive(false);
  state.visionActive = state.snifferActive = false;
  const a = getActiveActor();
  const b = getPartnerActor();
  room.scene.add(shawnMesh, gusMesh);
  a.position.set(room.spawn.x, 0, room.spawn.z);
  a.rotation.y = room.spawn.yaw;
  b.position.set(room.spawn.x + 1.3, 0, room.spawn.z - 0.3);
  b.rotation.y = room.spawn.yaw;
  resetPose(a);
  resetPose(b);
  state.camYaw = room.spawn.yaw + Math.PI;
  state.camPitch = 0.3;
  camera.fov = 68; // a wider lens indoors, where the camera can't back away
  camera.updateProjectionMatrix();
  if (room.setShelf) room.setShelf(state.foundPineapples.size);
  postfx.setScene(room.scene);
  camera.position.set(room.spawn.x, 2.4, room.spawn.z + 2);
}

function moveOutside() {
  if (!state.inside) return;
  const door = interiors.doors.find((d) => d.room === state.inside);
  unstageReveal();
  state.inside = null;
  scene.add(shawnMesh, gusMesh);
  const to = door ? door.exitTo : { x: 0, z: -26, yaw: 0 };
  const a = getActiveActor();
  const b = getPartnerActor();
  a.position.set(to.x, world.heightAt(to.x, to.z), to.z);
  a.rotation.y = to.yaw;
  b.position.set(to.x - 1.1, 0, to.z + 0.4);
  b.rotation.y = to.yaw;
  state.camYaw = to.yaw + Math.PI;
  postfx.setScene(scene);
  camera.fov = 54;
  camera.updateProjectionMatrix();
  camera.position.set(to.x, 3.5, to.z - 5);
}

// Door fade: darken, swap scenes at full black, then fade back in. Driven by the game loop.
function startDoor(target) {
  if (state.door || state.driving) return;
  audio.playClick();
  state.door = { phase: 'out', t: 0, target };
  document.getElementById('doorFade').classList.add('on');
}
function updateDoor(dt) {
  const d = state.door;
  if (!d) return;
  const half = settings.reduceMotion ? 0.12 : 0.32;
  d.t += Math.max(dt, 1 / 60); // at least one 60 Hz step per frame, so a stalled clock can't trap the player
  if (d.phase === 'out' && d.t >= half) {
    if (d.target) moveInside(d.target);
    else moveOutside();
    d.phase = 'in';
    d.t = 0;
    document.getElementById('doorFade').classList.remove('on');
    if (state.inside) showToast(`📍 ${roomOf(state.inside).name}`);
  } else if (d.phase === 'in' && d.t >= half) {
    state.door = null;
  }
}

// A small chooser (used by the interrogation room)
function openChoice({ eyebrow, title, options }) {
  document.getElementById('choiceEyebrow').textContent = eyebrow;
  document.getElementById('choiceTitle').textContent = title;
  const list = document.getElementById('choiceList');
  list.textContent = '';
  options.forEach((o) => {
    const b = document.createElement('button');
    b.className = 'btn-secondary-lg';
    b.textContent = o.label;
    b.addEventListener('click', () => {
      document.getElementById('choiceOverlay').classList.add('hidden');
      o.onPick();
    });
    list.appendChild(b);
  });
  document.getElementById('choiceOverlay').classList.remove('hidden');
  const first = list.querySelector('button');
  if (first) first.focus();
}

// Suspects live outdoors; the interrogation room and the reveal borrow them for a scene.
const borrowed = [];
function borrowNpc(n, room) {
  if (borrowed.some((b) => b.n === n)) return;
  borrowed.push({ n, parent: n.mesh.parent, pos: n.mesh.position.clone(), rot: n.mesh.rotation.y });
  room.scene.add(n.mesh);
}
function returnBorrowed() {
  while (borrowed.length) {
    const b = borrowed.pop();
    b.parent.add(b.n.mesh);
    b.n.mesh.position.copy(b.pos);
    b.n.mesh.rotation.y = b.rot;
    resetPose(b.n.mesh);
  }
}

function bringInSuspect(n) {
  const room = roomOf('sbpd');
  const seat = room.interrogation;
  borrowNpc(n, room);
  n.mesh.position.set(seat.suspect.x, 0, seat.suspect.z);
  n.mesh.rotation.y = Math.PI / 2;
  const hero = getActiveActor();
  hero.position.set(seat.hero.x, 0, seat.hero.z);
  getPartnerActor().position.set(seat.hero.x + 0.2, 0, seat.hero.z + 1.6);
  interrogation.open(n, INTERROGATIONS[n.id], { gap: 2.4 });
}

function orderSmoothie() {
  openDialogue([
    { speaker: 'BARISTA', avatar: 'B', role: 'Harbor Breeze Cafe', text: 'Pineapple smoothie again? I started blending one the second the Blueberry pulled up.' },
    { speaker: CAST.shawn.short, avatar: 'S', text: castText('Put it on the Psych tab. {gus} will cover it.') }
  ]);
}

// Smoothie delivery: a random drop-off, timed by how far it is from the cafe
let lastDelivery = null;
function startDelivery() {
  const options = DELIVERIES.filter((d) => d.id !== lastDelivery);
  const dest = options[Math.floor(Math.random() * options.length)];
  lastDelivery = dest.id;
  const dist = Math.hypot(dest.at[0] + 24, dest.at[1] + 28.4);
  challenges.startDelivery(dest, Math.round(dist / 5.5 + 22));
}

function useRoomObject(it) {
  audio.playClick();
  if (it.kind === 'board') return openBoard();
  if (it.kind === 'shelf') {
    const n = state.foundPineapples.size;
    return openDialogue({ speaker: CAST.gus.short, avatar: 'G', text: `${n} of ${PINEAPPLE_TOTAL} spots filled. This case hides ${PINEAPPLES.length} and you’ve found ${epPineapples()}. The rest are out there in the other cases, Shawn.` });
  }
  if (it.kind === 'counter') {
    if (challenges.active && challenges.active.kind === 'delivery') return showToast('You still have a smoothie to deliver!');
    return openChoice({
      eyebrow: 'HARBOR BREEZE CAFE',
      title: 'What’ll it be?',
      options: [
        { label: 'Order a pineapple smoothie', onPick: () => orderSmoothie() },
        { label: 'Take a smoothie delivery', onPick: () => startDelivery() }
      ]
    });
  }
  if (it.kind === 'note') return openDialogue({ speaker: CAST.shawn.short, avatar: 'S', text: it.text });
  if (it.kind === 'interrogate') {
    const suspects = NPCS.filter((n) => INTERROGATIONS[n.id] && !(state.caseSolved && n.id === META.culprit));
    return openChoice({
      eyebrow: 'INTERROGATION ROOM',
      title: 'Who do you bring in?',
      options: suspects.map((n) => ({ label: n.name, onPick: () => bringInSuspect(n) }))
    });
  }
}

function getActiveActor() {
  if (state.driving) return car;
  return state.activeChar === 'shawn' ? shawnMesh : gusMesh;
}

function getPartnerActor() {
  return state.activeChar === 'shawn' ? gusMesh : shawnMesh;
}

function buildInteractables() {
  const list = [];
  const room = roomOf(state.inside);
  if (room) {
    room.interactables.forEach((it) => list.push({ type: 'room', ref: it, label: it.kind === 'shelf' ? `Pineapple shelf · ${state.foundPineapples.size} of ${PINEAPPLE_TOTAL}` : it.label, x: it.x, z: it.z }));
    NPCS.forEach((n) => n.room === room.id && list.push({ type: 'npc', ref: n, label: `Talk to ${n.name}`, x: n.x, z: n.z }));
    list.push({ type: 'exit', label: `Leave the ${room.name}`, x: room.exit.x, z: room.exit.z });
    return list;
  }
  CLUES.forEach((c) => {
    list.push({
      type: 'clue',
      ref: c,
      label: state.foundClues.has(c.id) ? `Re-examine ${c.name}` : `Inspect ${c.name}`,
      x: c.x,
      z: c.z
    });
  });
  PINEAPPLES.forEach((p) => {
    if (!state.foundPineapples.has(p.id)) {
      list.push({ type: 'pineapple', ref: p, label: `Grab Golden Pineapple 🍍`, x: p.x, z: p.z });
    }
  });
  NPCS.forEach((n) => {
    if (!n.room) list.push({ type: 'npc', ref: n, label: `Talk to ${n.name}`, x: n.x, z: n.z });
  });
  interiors.doors.forEach((d) => list.push({ type: 'door', ref: d, label: d.label, x: d.x, z: d.z }));
  list.push({
    type: 'car',
    label: state.driving ? 'Exit the Blueberry' : 'Drive the Blueberry',
    x: car.position.x,
    z: car.position.z
  });
  return list;
}

function interact() {
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) return;
  if (state.driving) {
    // Exit Blueberry
    state.driving = false;
    state.carSpeed = 0;
    audio.stopEngine();
    if (challenges.active && challenges.active.kind === 'run') challenges.cancel('Time trial cancelled: you left the Blueberry.');
    if (radio.station) radio.off();
    vehicle.reset();
    const exitPos = car.position.clone().add(new THREE.Vector3(2.4, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y));
    const safeX = blocked(exitPos.x, exitPos.z) ? car.position.x : exitPos.x;
    const safeZ = blocked(exitPos.x, exitPos.z) ? car.position.z + 2.5 : exitPos.z;
    shawnMesh.visible = true;
    gusMesh.visible = true;
    getActiveActor().position.set(safeX, 0, safeZ);
    getPartnerActor().position.set(safeX - 1.5, 0, safeZ + 0.6);
    showToast('Parked the Blueberry · Back on foot.');
    updateHUD();
    return;
  }

  if (!state.nearby) {
    showToast('Walk closer to a clue, person, or the Blueberry.');
    return;
  }

  const o = state.nearby;
  if (o.type === 'car') {
    state.driving = true;
    state.visionActive = false;
    state.snifferActive = false;
    vision.deactivate();
    sniffer.setActive(false);
    shawnMesh.visible = false;
    gusMesh.visible = false;
    audio.playClick();
    showToast('BLUEBERRY ENGAGED · SPACE TO DRIFT · H FOR HORN');
    updateHUD();
    return;
  }

  if (o.type === 'pineapple') {
    state.foundPineapples.add(o.ref.id);
    syncWorldCollectibles();
    audio.playPineapple();
    spawnBurst(new THREE.Vector3(o.x, 0.5, o.z), '#f4c84a', 24, 5);
    showToast(`🍍 GOLDEN PINEAPPLE FOUND! (${epPineapples()} / ${PINEAPPLES.length})`);
    openDialogue({
      speaker: state.activeChar === 'shawn' ? 'SHAWN' : 'GUS',
      role: 'Psych Detective Agency',
      text:
        state.activeChar === 'shawn'
          ? `Should I slice this up for the road? (${epPineapples()} of ${PINEAPPLES.length} in this case, ${state.foundPineapples.size} of ${PINEAPPLE_TOTAL} on the shelf!)`
          : `Wait—why are there golden pineapples hidden all over Santa Barbara? (${epPineapples()} / ${PINEAPPLES.length})`
    });
    saveGame();
    updateHUD();
    return;
  }

  if (o.type === 'clue') {
    const c = o.ref;
    const firstTime = !state.foundClues.has(c.id);
    if (firstTime) {
      state.foundClues.add(c.id);
      syncWorldCollectibles();
      audio.playClueFound();
      spawnBurst(new THREE.Vector3(c.x, 0.4, c.z), '#4fd1be', 20, 4.5);
      showToast(`CLUE LOGGED · ${c.name.toUpperCase()}`);
      const sp = toScreen(c.x, 0.6, c.z);
      vision.queueSnap(sp.onScreen ? sp.x : window.innerWidth / 2, sp.onScreen ? sp.y : window.innerHeight / 2, c.name, { kind: 'clue', id: c.id, fact: c.fact });
      updateHUD();
    }
    const isShawn = state.activeChar === 'shawn';
    // Gus-exclusive research: his lab note only lands in the notebook when Gus does the inspecting
    if (!isShawn && !notebook.nb.gusNotes.has(c.id)) {
      notebook.nb.gusNotes.add(c.id);
      showToast(`🧪 GUS LAB NOTE · ${c.name}`);
    }
    saveGame();
    openDialogue([
      {
        speaker: isShawn ? 'SHAWN' : 'GUS',
        role: isShawn ? 'Lead “Psychic” Detective' : 'Super Sniffer & Research',
        text: isShawn ? c.shawnLine : c.gusLine
      },
      {
        speaker: isShawn ? 'GUS' : 'SHAWN',
        role: isShawn ? 'Research & Reality Check' : 'Lead “Psychic” Detective',
        text: isShawn
          ? 'Shawn, switch to me (TAB) and inspect it again. I can run the science on this.'
          : `${c.gusInsight} I’ve heard it both ways, Gus. Added "${c.name}" to the Case Board (B)!`
      }
    ]);
    return;
  }

  if (o.type === 'door') {
    startDoor(o.ref.room);
    return;
  }
  if (o.type === 'exit') {
    startDoor(null);
    return;
  }
  if (o.type === 'room') {
    useRoomObject(o.ref);
    return;
  }

  if (o.type === 'npc') {
    handleNpcDialogue(o.ref);
  }
}

function handleNpcDialogue(npc) {
  const clues = state.foundClues.size;
  const deds = state.solvedDeductions.size;

  const say = (text) => openDialogue({ speaker: npc.name, role: npc.role, avatar: npc.avatar, text: castText(text) });
  if (npc.id === 'vick') {
    if (state.caseSolved) {
      say(META.vickSolved);
    } else if (deds >= DEDUCTIONS.length) {
      startPsychicReveal();
    } else {
      openDialogue([
        { speaker: npc.name, role: npc.role, avatar: npc.avatar, text: `Mr. Spencer, Mr. Guster. ${META.vickBrief} You have ${clues} of ${CLUES.length} clues and ${deds} of ${DEDUCTIONS.length} deductions ready.` },
        { speaker: npc.name, role: npc.role, avatar: npc.avatar, text: 'Bring me three solid red-string deductions on your Evidence Board (B), and I’ll let you present your “psychic” theory before Lassiter makes an arrest.' }
      ]);
    }
    return;
  }

  if (META.lines[npc.id]) {
    say(state.caseSolved ? META.lines[npc.id].after : META.lines[npc.id].before);
    return;
  }

  // Suspects: open an interrogation (two-shot camera, statements, Present Evidence)
  if (INTERROGATIONS[npc.id]) {
    if (state.caseSolved && npc.id === META.culprit) {
      say(META.culpritSolvedLine);
      return;
    }
    interrogation.open(npc, INTERROGATIONS[npc.id]);
    return;
  }
}

// ============================================
// MODALS & CONTROLS
// ============================================
function isAnyModalOpen() {
  return (
    !document.getElementById('titleOverlay').classList.contains('hidden') ||
    !document.getElementById('visionOverlay').classList.contains('hidden') ||
    !document.getElementById('boardOverlay').classList.contains('hidden') ||
    !document.getElementById('revealOverlay').classList.contains('hidden') ||
    !document.getElementById('victoryOverlay').classList.contains('hidden') ||
    !document.getElementById('helpOverlay').classList.contains('hidden') ||
    !document.getElementById('pauseOverlay').classList.contains('hidden') ||
    !document.getElementById('settingsOverlay').classList.contains('hidden') ||
    !document.getElementById('choiceOverlay').classList.contains('hidden') ||
    !document.getElementById('timesOverlay').classList.contains('hidden') ||
    (typeof interrogation !== 'undefined' && interrogation.isOpen)
  );
}

function closeAllModals() {
  ['visionOverlay', 'boardOverlay', 'helpOverlay', 'mapOverlay', 'choiceOverlay', 'timesOverlay'].forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });
}

function openBoard() {
  closeAllModals();
  document.getElementById('boardOverlay').classList.remove('hidden');
  renderBoard();
  requestAnimationFrame(() => corkboard.fit());
}

function toggleAbility() {
  if (!state.started || state.dialogueOpen || state.driving || isAnyModalOpen()) {
    if (state.driving) showToast('Park the Blueberry first to use Vision / Super Sniffer!');
    return;
  }
  if (state.inside) {
    showToast(state.activeChar === 'shawn' ? 'Nothing to replay in here. Vision works at the scenes outside.' : 'Too much coffee smell in here. The Sniffer works outside.');
    return;
  }
  if (state.activeChar === 'shawn') {
    state.visionActive = !state.visionActive;
    state.snifferActive = false;
    audio.playVisionToggle(state.visionActive, false);
    if (state.visionActive) {
      vision.activate();
      haptic(settings, 25);
      showToast("SHAWN'S VISION · Memory echoes replay 2:10–2:25. Tap a glint to snap it!");
    } else vision.deactivate();
  } else {
    state.snifferActive = !state.snifferActive;
    state.visionActive = false;
    vision.deactivate();
    audio.playVisionToggle(state.snifferActive, true);
    if (state.snifferActive) showToast("GUS'S SUPER SNIFFER · Follow a scent ribbon to where it leads.");
  }
  sniffer.setActive(state.snifferActive);
  updateCharacterUI();
}

function switchPartner() {
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) return;
  state.activeChar = state.activeChar === 'shawn' ? 'gus' : 'shawn';
  vision.deactivate();
  sniffer.setActive(false);
  state.visionActive = false;
  state.snifferActive = false;
  audio.playClick();
  showToast(
    state.activeChar === 'shawn'
      ? 'Shawn Spencer is taking the lead!'
      : 'Burton “Gus” Guster is taking over. Super Sniffer ready!'
  );
  saveGame();
  updateHUD();
}

// ============================================
// INPUT HANDLING (Keyboard + Gamepad + Touch, via input.js) and PAUSE
// ============================================
const input = createInput({
  joystickZone: document.getElementById('joystickZone'),
  joystickKnob: document.getElementById('joystickKnob')
});
input.bindTouchButtons(document.getElementById('mobileControls'));

function toggleOverlay(id, render) {
  const el = document.getElementById(id);
  if (el.classList.contains('hidden')) {
    closeAllModals();
    if (render) render();
    el.classList.remove('hidden');
  } else el.classList.add('hidden');
}

function cycleTimeOfDay() {
  const next = atmosphere.nextPreset();
  if (settings.reduceMotion) atmosphere.setHour(next.hour);
  showToast(`${next.icon} ${next.name}`);
  saveGame();
}

// Gameplay actions are ignored while paused or before the case starts.
const playable = () => state.started && !state.paused && !state.door;
// Best times panel (pause menu)
function openTimes() {
  const list = document.getElementById('timesList');
  list.textContent = '';
  challenges.table().forEach((r) => {
    const row = document.createElement('div');
    row.className = 'times-row';
    const n = document.createElement('span');
    n.textContent = r.name;
    const t = document.createElement('span');
    t.className = 't';
    t.textContent = r.times.length ? r.times.slice(0, 3).join(' · ') : '—';
    row.append(n, t);
    list.appendChild(row);
  });
  document.getElementById('timesOverlay').classList.remove('hidden');
}
document.getElementById('btnPauseTimes').addEventListener('click', openTimes);
document.getElementById('closeTimes').addEventListener('click', () => document.getElementById('timesOverlay').classList.add('hidden'));
document.getElementById('choiceCancel').addEventListener('click', () => document.getElementById('choiceOverlay').classList.add('hidden'));

input.on('interact', () => {
  if (!playable()) return;
  if (state.dialogueOpen) nextDialogue();
  else if (!isAnyModalOpen()) interact();
});
input.on('confirm', () => {
  if (playable() && state.dialogueOpen) nextDialogue();
});
input.on('ability', () => playable() && toggleAbility());
input.on('switch', () => playable() && switchPartner());
input.on('board', () => {
  if (!playable() || state.dialogueOpen) return;
  const el = document.getElementById('boardOverlay');
  if (el.classList.contains('hidden')) openBoard();
  else el.classList.add('hidden');
});
input.on('memory', () => {
  if (!playable() || state.dialogueOpen) return;
  toggleOverlay('visionOverlay', renderMemoryLog);
});
input.on('map', () => playable() && document.getElementById('mapOverlay').classList.toggle('hidden'));
input.on('time', () => playable() && cycleTimeOfDay());
input.on('radio', () => {
  if (!playable()) return;
  if (!state.driving) return showToast('The radio is in the Blueberry. Hop in first!');
  audio.init();
  const now = radio.cycle();
  showToast(now ? `📻 ${now.freq} FM · ${now.name}` : '📻 Radio off');
});
input.on('horn', () => {
  if (playable() && state.driving) {
    audio.playHorn();
    haptic(settings, 20);
    showToast('BEEP BEEP! 🚙');
  }
});
input.on('pause', () => {
  if (!state.started) return;
  if (state.paused) resumeGame();
  else pauseGame();
});
input.on('back', () => {
  if (!state.started) {
    if (menus.isSettingsOpen()) menus.closeSettings();
    return;
  }
  if (menus.isSettingsOpen()) return menus.closeSettings();
  if (!document.getElementById('timesOverlay').classList.contains('hidden')) return document.getElementById('timesOverlay').classList.add('hidden');
  if (state.paused) return resumeGame();
  if (interrogation.isOpen) {
    const picker = document.getElementById('ixPicker');
    if (!picker.classList.contains('hidden')) picker.classList.add('hidden');
    else interrogation.close('left');
    return;
  }
  const overlayOpen = ['visionOverlay', 'boardOverlay', 'helpOverlay', 'mapOverlay', 'choiceOverlay', 'timesOverlay'].some(
    (id) => !document.getElementById(id).classList.contains('hidden')
  );
  if (overlayOpen) closeAllModals();
  else if (state.dialogueOpen) nextDialogue();
  else if (!state.driving || input.lastDevice !== 'gamepad') pauseGame(); // gamepad B is the handbrake while driving
});

function pauseGame() {
  if (!state.started || state.paused) return;
  // Don't stack the pause menu over the reveal or victory screens.
  if (!document.getElementById('revealOverlay').classList.contains('hidden')) return;
  state.paused = true;
  input.clear();
  audio.suspend();
  menus.openPause();
}

function resumeGame() {
  if (!state.paused) return;
  state.paused = false;
  menus.closePause();
  audio.init();
  audio.resume();
  clock.getDelta(); // drop the time spent paused
}

// Auto-pause when the app is backgrounded, the phone locks, or the tab loses focus.
watchVisibility(() => {
  audio.suspend(); // always silence, even on screens where the pause menu can't open (reveal, title)
  if (state.started) pauseGame();
});
// iOS only resumes audio from a user gesture, so any tap while unpaused brings sound back.
const resumeAudioIfPlaying = () => {
  if (!state.paused && audio.ctx) audio.resume();
};
window.addEventListener('pointerup', resumeAudioIfPlaying);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) resumeAudioIfPlaying();
});

// Mouse / touch drag camera orbit + scroll zoom
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
let dragId = null;
canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  dragId = e.pointerId;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});
let downX = 0;
let downY = 0;
let downAt = 0;
canvas.addEventListener('pointerdown', (e) => {
  downX = e.clientX;
  downY = e.clientY;
  downAt = performance.now();
});
window.addEventListener('pointerup', (e) => {
  if (e.pointerId === dragId) isDragging = false;
  // A short tap (not a drag) on the scene inspects whatever glints under it while Vision is on
  if (e.target === canvas && playable() && vision.active && Math.hypot(e.clientX - downX, e.clientY - downY) < 10 && performance.now() - downAt < 400) {
    const groups = [];
    world.animated.clueProps.forEach((entry) => groups.push(entry.group));
    vision.tryInspect(e.clientX, e.clientY, groups);
  }
});
window.addEventListener('pointercancel', () => (isDragging = false));
window.addEventListener('pointermove', (e) => {
  if (!isDragging || e.pointerId !== dragId || !playable()) return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  const sens = settings.cameraSensitivity;
  state.camYaw -= dx * 0.0055 * sens;
  state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.004 * sens * (settings.invertY ? -1 : 1), 0.16, 0.92);
});
canvas.addEventListener(
  'wheel',
  (e) => {
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.008, 6, 20);
  },
  { passive: true }
);

if (isTouchDevice()) {
  document.body.classList.add('is-touch');
  document.getElementById('mobileControls').classList.remove('hidden');
}

// ============================================
// UI BUTTON WIRING
// ============================================
// ============================================
// FILING CABINET: episode select on the title screen
// ============================================
function renderCabinet(sv) {
  const cab = document.getElementById('caseCabinet');
  cab.textContent = '';
  EPISODES.forEach((e) => {
    const rec = sv && sv.episodes[e.id];
    const status = !rec ? 'New case' : rec.caseSolved ? `Solved · rank ${rec.rank || '—'}` : `In progress · ${rec.foundClues.length} of ${e.clues} clues`;
    const b = document.createElement('button');
    b.className = 'case-drawer' + (e.id === EPISODE_ID ? ' current' : '') + (rec && rec.caseSolved ? ' solved' : '');
    b.dataset.ep = e.id;
    b.setAttribute('aria-pressed', String(e.id === EPISODE_ID));
    const tag = document.createElement('span');
    tag.className = 'drawer-tag';
    tag.textContent = `CASE FILE ${e.number}`;
    const title = document.createElement('span');
    title.className = 'drawer-title';
    title.textContent = e.title;
    const desc = document.createElement('span');
    desc.className = 'drawer-desc';
    desc.textContent = e.logline;
    const st = document.createElement('span');
    st.className = 'drawer-status';
    st.textContent = status;
    b.append(tag, title, desc, st);
    b.addEventListener('click', () => {
      if (e.id === EPISODE_ID) return;
      audio.playClick && audio.playClick();
      rememberEpisode(e.id);
      cab.classList.add('loading');
      document.getElementById('cabinetNote').textContent = `Pulling case file ${e.number}…`;
      location.reload();
    });
    cab.appendChild(b);
  });
}
document.getElementById('nbTitle').textContent = META.title;
document.getElementById('boardTitle').textContent = META.title;
{
  const sv = loadSave();
  renderCabinet(sv);
  if (sv && sv.episodes[EPISODE_ID]) document.getElementById('btnContinueGame').classList.remove('hidden');
  // Collected pineapples belong to the whole shelf (all episodes), so they load even on a new case
  if (sv) state.foundPineapples = new Set(sv.global.pineapples);
  syncWorldCollectibles();
}

function applySettings() {
  quality = applyQuality(renderer, sunLight, settings.quality);
  if (postfx) postfx.configure(quality);
  audio.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted);
  document.getElementById('audioBtn').textContent = settings.muted ? '🔇' : '🔊';
  document.body.classList.toggle('reduce-motion', settings.reduceMotion);
}

const menus = createMenus({
  settings,
  onSettingsChange: applySettings,
  onResume: resumeGame,
  onRestart: () => {
    clearEpisode(EPISODE_ID);
    location.reload();
  },
  onQuit: () => {
    saveGame();
    location.reload();
  },
  onHelp: () => {
    document.getElementById('helpOverlay').classList.remove('hidden');
  }
});
applySettings();

function beginPlay(resume = false) {
  audio.init();
  applySettings();
  if (resume) loadGame();
  state.started = true;
  document.getElementById('titleOverlay').classList.add('hidden');
  updateHUD();
  if (!resume) {
    openDialogue(META.intro.map((l) => ({ speaker: CAST[l.who].short, role: CAST[l.who].role, avatar: CAST[l.who].avatar, text: castText(l.text) })));
  }
}

document.getElementById('btnStartGame').onclick = () => {
  clearEpisode(EPISODE_ID);
  state.foundClues.clear();
  state.solvedDeductions.clear();
  state.caseSolved = false;
  syncWorldCollectibles();
  // New case: start where the story starts, at the hour it starts
  getActiveActor().position.set(META.start.x, world.heightAt(META.start.x, META.start.z), META.start.z);
  getPartnerActor().position.set(META.start.x - 2.4, world.heightAt(META.start.x - 2.4, META.start.z - 0.8), META.start.z - 0.8);
  atmosphere.setHour(META.startHour);
  beginPlay(false);
};
document.getElementById('btnContinueGame').onclick = () => beginPlay(true);
document.getElementById('switchBtn').onclick = switchPartner;
document.getElementById('visionBtn').onclick = toggleAbility;
document.getElementById('boardBtn').onclick = openBoard;
document.getElementById('closeBoard').onclick = () => document.getElementById('boardOverlay').classList.add('hidden');
document.getElementById('btnStartReveal').onclick = startPsychicReveal;
document.getElementById('memoryBtn').onclick = () => {
  closeAllModals();
  renderMemoryLog();
  document.getElementById('visionOverlay').classList.remove('hidden');
};
document.getElementById('mapBtn').onclick = () => document.getElementById('mapOverlay').classList.toggle('hidden');
document.getElementById('cornerMinimap').onclick = () => document.getElementById('mapOverlay').classList.toggle('hidden');
document.getElementById('closeMap').onclick = () => document.getElementById('mapOverlay').classList.add('hidden');
document.getElementById('helpBtn').onclick = () => document.getElementById('helpOverlay').classList.remove('hidden');
document.getElementById('closeHelp').onclick = () => document.getElementById('helpOverlay').classList.add('hidden');
document.getElementById('dialogueContinue').onclick = nextDialogue;
document.getElementById('hornHintPill').onclick = () => {
  if (state.driving) audio.playHorn();
};
document.getElementById('timeBtn').onclick = cycleTimeOfDay;
document.getElementById('pauseBtn').onclick = pauseGame;
document.getElementById('audioBtn').onclick = () => {
  audio.init();
  settings.muted = !settings.muted;
  saveSettings(settings);
  menus.syncSettingsUI();
  applySettings();
};
document.getElementById('btnFreeRoam').onclick = () => {
  document.getElementById('victoryOverlay').classList.add('hidden');
  showToast('FREE ROAM UNLOCKED · Try Sunset mode (T) & find all 5 Pineapples!');
};
document.getElementById('btnReplayCase').onclick = () => {
  clearEpisode(EPISODE_ID);
  location.reload();
};
document.getElementById('btnResetSave').onclick = () => {
  clearEpisode(EPISODE_ID);
  location.reload();
};

// ============================================
// MAIN UPDATE & ANIMATION LOOP
// ============================================
const clock = new THREE.Clock();
let elapsed = 0;

function updateMovement(dt) {
  if (!state.started || state.paused || state.door || state.dialogueOpen || isAnyModalOpen()) {
    audio.updateEngine(false, 0);
    return;
  }

  const right = input.move.x;
  const fwd = state.driving ? THREE.MathUtils.clamp(input.move.y + input.throttle, -1, 1) : input.move.y;

  if (state.driving) {
    const drifting = input.held('drift');
    const maxSpeed = 19;
    const res = vehicle.update(dt, { throttle: fwd, steer: right, drift: drifting });
    state.carSpeed = res.speed;
    if (res.blocked) audio.playError();
    state.carSteer = THREE.MathUtils.lerp(state.carSteer, -right * 0.42, 0.2);

    // Ground height (wharf planks, docks, the hill)
    car.position.y = world.heightAt(car.position.x, car.position.z) + (car.position.z < -33.5 ? 0.02 : 0.04);

    // Wheel spin, steer and brake lights (the body's pitch/roll/bounce come from vehicle.js)
    car.userData.wheels.forEach((w) => (w.rotation.x += state.carSpeed * dt * 2.1));
    car.userData.frontPivots.forEach((p) => (p.rotation.y = state.carSteer));
    car.userData.taillightMat.emissiveIntensity = res.braking || drifting || (fwd < -0.1 && state.carSpeed > 0.3) ? 1.8 : 0.25;
    if (res.skidding && !state.skidSound) audio.playSkid && audio.playSkid();
    state.skidSound = res.skidding;

    const mph = Math.round(Math.abs(state.carSpeed) * 2.4);
    document.getElementById('carSpeedLabel').textContent = mph > 0 ? `${mph} MPH` : 'IDLE';
    audio.updateEngine(true, state.carSpeed / maxSpeed, fwd);
  } else {
    audio.updateEngine(false, 0);
    document.getElementById('carSpeedLabel').textContent = 'PARKED';

    const actor = getActiveActor();
    let moveSpeed = 0;
    if (Math.hypot(fwd, right) > 0.08) {
      // Camera-relative movement
      const forwardVec = new THREE.Vector3(-Math.sin(state.camYaw), 0, -Math.cos(state.camYaw));
      const rightVec = new THREE.Vector3(Math.cos(state.camYaw), 0, -Math.sin(state.camYaw));
      const dir = new THREE.Vector3()
        .addScaledVector(forwardVec, fwd)
        .addScaledVector(rightVec, right)
        .normalize();

      const sprint = input.held('sprint') ? 1.42 : 1.0;
      const speed = 6.2 * sprint;
      moveSpeed = speed;

      const nx = actor.position.x + dir.x * speed * dt;
      const nz = actor.position.z + dir.z * speed * dt;
      if (!blocked(nx, actor.position.z, 0.55)) actor.position.x = nx;
      if (!blocked(actor.position.x, nz, 0.55)) actor.position.z = nz;

      const targetYaw = Math.atan2(dir.x, dir.z);
      let diff = targetYaw - actor.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      actor.rotation.y += diff * Math.min(1, dt * 12);

      // Footstep audio
      state.stepTimer -= dt;
      if (state.stepTimer <= 0) {
        const room = roomOf(state.inside);
        const surf = room ? room.surface : actor.position.y > 0.1 && actor.position.z < -33 ? 'wood' : actor.position.y > 0.1 ? 'grass' : actor.position.z < -28 ? 'sand' : 'concrete';
        audio.playStep(surf);
        state.stepTimer = input.held('sprint') ? 0.26 : 0.36;
      }
    }

    actor.position.y = groundY(actor.position.x, actor.position.z);
    animateCharacter(actor, dt, moveSpeed, elapsed);

    // Partner Follow AI
    const partner = getPartnerActor();
    const toActor = new THREE.Vector3().subVectors(actor.position, partner.position);
    toActor.y = 0;
    const dist = toActor.length();
    let pSpeed = 0;
    if (dist > 2.4) {
      toActor.normalize();
      pSpeed = Math.min(6.4, (dist - 1.8) * 3.0);
      const px = partner.position.x + toActor.x * pSpeed * dt;
      const pz = partner.position.z + toActor.z * pSpeed * dt;
      if (!blocked(px, pz, 0.5)) {
        partner.position.x = px;
        partner.position.z = pz;
      }
      partner.rotation.y = Math.atan2(toActor.x, toActor.z);
    }
    partner.position.y = groundY(partner.position.x, partner.position.z);
    animateCharacter(partner, dt, pSpeed, elapsed);
  }
}

function updateNearbyPrompt() {
  const hint = document.getElementById('hint');
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) {
    hint.classList.remove('visible');
    return;
  }
  if (state.driving) {
    hint.innerHTML = `<kbd>E</kbd> Park &amp; Exit the Blueberry`;
    hint.classList.add('visible');
    return;
  }

  const pos = getActiveActor().position;
  const list = buildInteractables();
  let best = null;
  let bestDist = 3.8;
  for (const item of list) {
    const d = Math.hypot(pos.x - item.x, pos.z - item.z);
    if (d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  state.nearby = best;
  if (best) {
    hint.innerHTML = `<kbd>E</kbd> ${esc(best.label)}`;
    hint.classList.add('visible');
  } else {
    hint.classList.remove('visible');
  }
}

let dtCam = 0.016;
const camRay = new THREE.Raycaster();
const camRayDir = new THREE.Vector3();
const camLook = new THREE.Vector3();
function updateCamera() {
  if (!state.started) {
    // Cinematic slow pan over Santa Barbara on Title Screen (nearly still with Reduce Motion)
    const a = elapsed * (settings.reduceMotion ? 0.02 : 0.14);
    camera.position.set(Math.sin(a) * 28, 16, -24 + Math.cos(a) * 26);
    camera.lookAt(0, 2, -32);
    return;
  }

  // Cinematic overrides: reveal camera cuts and the interrogation two-shot
  if (state.cinematic) {
    if (state.cinematic.snap) {
      camera.position.copy(state.cinematic.pos);
      state.cinematic.snap = false;
    } else camera.position.lerp(state.cinematic.pos, 0.08);
    camera.lookAt(state.cinematic.look);
    return;
  }
  if (interrogation.isOpen) {
    camera.position.lerp(interrogation.shot.pos, settings.reduceMotion ? 1 : 0.1);
    camera.lookAt(interrogation.shot.look);
    return;
  }
  const target = getActiveActor();
  // Right stick orbit (gamepad)
  if (input.look.x || input.look.y) {
    const sens = settings.cameraSensitivity * dtCam;
    state.camYaw -= input.look.x * 2.4 * sens;
    state.camPitch = THREE.MathUtils.clamp(state.camPitch + input.look.y * 1.6 * sens * (settings.invertY ? -1 : 1), 0.16, 0.92);
  }
  if (state.driving && !isDragging && !input.look.x) {
    // Smoothly align camera behind Blueberry when driving
    const desiredYaw = car.rotation.y + Math.PI;
    let diff = desiredYaw - state.camYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.camYaw += diff * 0.055;
  }

  const room = roomOf(state.inside);
  const dist = room ? Math.min(state.camDist, 4.0) : state.driving ? state.camDist * 1.18 : state.camDist;
  const offset = new THREE.Vector3(
    Math.sin(state.camYaw) * Math.cos(state.camPitch) * dist,
    Math.sin(state.camPitch) * dist + 1.4,
    Math.cos(state.camYaw) * Math.cos(state.camPitch) * dist
  );

  const desiredPos = target.position.clone().add(offset);
  if (room) {
    // Indoors: keep the camera inside the walls and under the ceiling, and in front of inner walls
    room.clampCamera(desiredPos);
    camLook.set(target.position.x, target.position.y + 1.3, target.position.z);
    camRayDir.subVectors(desiredPos, camLook);
    const len = camRayDir.length();
    camRay.set(camLook, camRayDir.normalize());
    camRay.far = len;
    const wall = camRay.intersectObjects(room.occluders, false)[0];
    if (wall) desiredPos.copy(camLook).addScaledVector(camRayDir, Math.max(0.6, wall.distance - 0.3));
    camera.position.lerp(desiredPos, wall ? 0.4 : 0.2);
    camera.lookAt(target.position.x, target.position.y + 1.3, target.position.z);
    return;
  }
  // Camera collision: if a building sits between the hero and the camera, pull the camera in front of it.
  camLook.set(target.position.x, target.position.y + 1.4, target.position.z);
  camRayDir.subVectors(desiredPos, camLook);
  const want = camRayDir.length();
  camRayDir.normalize();
  camRay.set(camLook, camRayDir);
  camRay.far = want;
  const hit = camRay.intersectObjects(world.occluders, false)[0];
  if (hit) desiredPos.copy(camLook).addScaledVector(camRayDir, Math.max(1.6, hit.distance - 0.45));
  camera.position.lerp(desiredPos, hit ? 0.35 : 0.12);
  camera.lookAt(target.position.x, target.position.y + 1.4, target.position.z);
}

function animate() {
  requestAnimationFrame(animate);
  input.update();
  if (state.paused) {
    clock.getDelta();
    return; // frame stays frozen behind the pause menu; no CPU/GPU work while paused
  }
  const real = Math.min(clock.getDelta(), 0.05);
  const dt = state.fixedDt || real; // tests can pin a 60 Hz step (debug only)
  dtCam = dt;
  elapsed += dt;

  updateDoor(dt);
  updateMovement(dt);
  if (!state.driving) vehicle.updateSmoke(dt);
  city.update(dt, { player: getActiveActor().position, car: car.position, carSpeed: state.driving ? state.carSpeed : 0, elapsed, inside: state.inside });
  world.updateWorld(dt, elapsed, state.visionActive, state.snifferActive);
  if (state.inside) roomOf(state.inside).update(dt, elapsed);

  // Subtle NPC idle breathing
  NPCS.forEach((n) => animateCharacter(n.mesh, dt, 0, elapsed));

  updateParticles(dt);
  updateCamera();
  atmosphere.update(dt, camera.position);
  if (state.inside) renderer.toneMappingExposure = roomOf(state.inside).exposure;
  const actorPos = getActiveActor().position;
  vision.update(dt, elapsed, actorPos);
  if (vision.active) {
    TIMELINE_EVENTS.forEach((ev, i) => {
      if (Math.abs(vision.t - ev.t) < 0.35 && notebook.learnEvent(i)) {
        showToast(`🕑 ${vision.clockLabel(ev.t).replace(/:\d\d (AM|PM)$/, ' $1')} · ${ev.label}`);
        saveGame();
      }
    });
  }
  interrogation.update(dt, elapsed);
  const playingNow = state.started && !state.door && !state.dialogueOpen && !isAnyModalOpen() && !state.cinematic;
  if (playingNow || !challenges.active) {
    challenges.update(dt, { pos: state.driving ? car.position : getActiveActor().position, driving: state.driving, inside: state.inside, elapsed });
  }
  music.setMood(musicMood());
  music.setNight(atmosphere.env.night);
  ambience.update(dt, { pos: getActiveActor().position, inside: state.inside, night: atmosphere.env.night, playing: state.started });
  banter.update(dt, {
    playing: playingNow,
    district: document.getElementById('districtTag').textContent,
    inside: state.inside,
    speed: state.driving ? Math.abs(state.carSpeed) : 0,
    moving: state.driving ? Math.abs(state.carSpeed) > 0.5 : input.move.x !== 0 || input.move.y !== 0,
    night: atmosphere.env.night
  });
  const reached = sniffer.update(dt, elapsed, actorPos);
  if (reached) {
    notebook.nb.trails.add(reached.id);
    audio.playClueFound();
    showToast(`👃 TRAIL FOLLOWED · ${reached.scent.label} led to ${reached.endLabel}`);
    saveGame();
  }
  // Vision / Sniffer screen grade eases in and out
  const ease = Math.min(1, dt * 5);
  postfx.fx.vision += ((state.visionActive ? 1 : 0) - postfx.fx.vision) * ease;
  postfx.fx.sniffer += ((state.snifferActive ? 1 : 0) - postfx.fx.sniffer) * ease;
  postfx.setBloom(0.32 + atmosphere.env.night * 0.45);
  updateNearbyPrompt();

  const activeActor = getActiveActor();
  if (state.started) {
    updateDistrictTag(activeActor.position);
    minimap.draw(
      {
        clues: CLUES,
        foundClues: state.foundClues,
        npcs: NPCS.filter((n) => !n.room),
        landmarks: world.landmarks,
        inside: state.inside ? roomOf(state.inside).name : null,
        carPos: car.position,
        playerPos: activeActor.position,
        playerYaw: activeActor.rotation.y
      },
      elapsed
    );
  }

  if (state.started) updateTimeLabel();
  postfx.render(dt, elapsed);
  const snap = vision.afterRender();
  if (snap) {
    notebook.addPhoto(snap);
    saveGame();
  }
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  postfx.resize();
  if (state.paused) postfx.render(0, elapsed);
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', () => setTimeout(onResize, 150));
watchContextLoss(canvas, {
  onLost: () => pauseGame(),
  onRestored: () => applySettings()
});

// Test hooks for headless screenshots (tools/render) and debugging. Only with ?debug=1.
if (/[?&]debug=1/.test(location.search)) {
  window.__psychDebug = { EP, CAST, META, EPISODE_ID, challenges, banter, vehicle, radio, city, music, ambience, audio, musicMood, renderer, scene, vision, sniffer, notebook, toScreen, interrogation, corkboard, NPCS, renderBoard, computeRank, interiors, moveInside, moveOutside, startDoor, state, camera, atmosphere, car, world, settings, postfx, getActiveActor, beginPlay };
}

updateHUD();
animate();
