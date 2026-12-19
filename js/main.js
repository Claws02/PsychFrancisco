import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { AudioEngine } from './audio.js';
import { CLUES, DEDUCTIONS, PINEAPPLES, SUSPECTS, REVEAL_STEPS } from './caseData.js';
import { createCharacter, animateCharacter, createBlueberry } from './characters.js';
import { buildSantaBarbaraWorld } from './world.js';
import { MiniMapRenderer } from './minimap.js';

const SAVE_KEY = 'psych_sb_save_v2';

// ============================================
// THREE.JS SCENE SETUP
// ============================================
const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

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

// Build Santa Barbara World
const world = buildSantaBarbaraWorld(scene, CLUES, PINEAPPLES);
const audio = new AudioEngine();
const minimap = new MiniMapRenderer(
  document.getElementById('minimapCanvas'),
  document.getElementById('fullMapCanvas')
);

// Time of Day Presets
const TIME_MODES = [
  {
    name: 'AFTERNOON',
    icon: '☀️',
    sky: '#85c4d2',
    fog: '#8bc7d4',
    sunColor: '#fff2cf',
    sunInt: 2.4,
    sunPos: [-32, 42, 22],
    hemiSky: '#eef9f7',
    hemiGround: '#5f7b6e',
    hemiInt: 1.55,
    lampInt: 0,
    headBeam: 0
  },
  {
    name: 'SUNSET',
    icon: '🌅',
    sky: '#e6986e',
    fog: '#df9c76',
    sunColor: '#ffb16b',
    sunInt: 2.2,
    sunPos: [-55, 16, -24],
    hemiSky: '#ffd9b3',
    hemiGround: '#4e485c',
    hemiInt: 1.2,
    lampInt: 1.1,
    headBeam: 1.8
  },
  {
    name: 'TWILIGHT',
    icon: '🌙',
    sky: '#1c2f47',
    fog: '#1e334c',
    sunColor: '#90b4e8',
    sunInt: 0.75,
    sunPos: [25, 36, -20],
    hemiSky: '#5878a3',
    hemiGround: '#1a2530',
    hemiInt: 0.75,
    lampInt: 2.2,
    headBeam: 4.5
  }
];
let timeModeIdx = 0;

function applyTimeOfDay() {
  const t = TIME_MODES[timeModeIdx];
  scene.background = new THREE.Color(t.sky);
  scene.fog = new THREE.Fog(t.fog, 48, 155);
  sunLight.color.set(t.sunColor);
  sunLight.intensity = t.sunInt;
  sunLight.position.set(...t.sunPos);
  hemiLight.color.set(t.hemiSky);
  hemiLight.groundColor.set(t.hemiGround);
  hemiLight.intensity = t.hemiInt;
  world.animated.lampLights.forEach((l) => {
    l.pt.intensity = t.lampInt;
    l.bulbMat.emissiveIntensity = t.lampInt > 0 ? 1.4 : 0.45;
  });
  car.userData.headBeam.intensity = t.headBeam;
  document.getElementById('timeBtn').innerHTML = `${t.icon} <span id="timeLabel">${t.name}</span>`;
}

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
shawnMesh.position.set(-4, 0, -14);
scene.add(shawnMesh);

const gusMesh = createCharacter({
  shirt: '#dbe8f0',
  tie: '#b83c3c',
  pants: '#28333d',
  skin: '#7a4b32',
  hair: '#1a1513',
  shoes: '#1a1a1a'
});
gusMesh.position.set(-6.5, 0, -14.5);
scene.add(gusMesh);

const car = createBlueberry();
car.position.set(-1.5, 0.02, -17.5);
car.rotation.y = Math.PI / 2;
scene.add(car);

// 6 Key Santa Barbara NPCs
const NPCS = [
  {
    id: 'vick',
    name: 'CHIEF KAREN VICK',
    role: 'Chief of Police · S.B.P.D.',
    avatar: 'V',
    x: 40.5,
    z: -4.2,
    rotY: -0.4,
    mesh: createCharacter({ shirt: '#f0f0f0', jacket: '#23364a', pants: '#1e2c3a', skin: '#e5b899', hair: '#d8b46a' })
  },
  {
    id: 'lassie',
    name: 'DET. CARLTON LASSITER',
    role: 'Head Detective · S.B.P.D.',
    avatar: 'L',
    x: 44.2,
    z: -4.6,
    rotY: -0.7,
    mesh: createCharacter({ shirt: '#eef2f5', jacket: '#2c3640', tie: '#8a2c2c', pants: '#252e36', skin: '#e0b090', hair: '#2a221d' })
  },
  {
    id: 'juliet',
    name: 'DET. JULIET O\'HARA',
    role: 'Junior Detective · S.B.P.D.',
    avatar: 'J',
    x: 42.4,
    z: -2.2,
    rotY: -0.2,
    mesh: createCharacter({ shirt: '#f5dce0', jacket: '#3b4c5e', pants: '#273542', skin: '#e8bca0', hair: '#e2c06e' })
  },
  {
    id: 'marina',
    name: 'MARINA VANCE',
    role: 'Gallery Assistant · Witness',
    avatar: 'M',
    x: 2.5,
    z: -46.5,
    rotY: -0.4,
    mesh: createCharacter({ shirt: '#d96b59', pants: '#2b3947', skin: '#d8a484', hair: '#4a2b20' })
  },
  {
    id: 'sal',
    name: 'CAPTAIN SAL',
    role: 'Stearns Wharf Fisherman',
    avatar: 'C',
    x: -4.8,
    z: -38.8,
    rotY: 0.6,
    mesh: createCharacter({ shirt: '#e6b84c', pants: '#2f4b5e', skin: '#c98e68', hair: '#c9c9c9', hat: '#2c4f63' })
  },
  {
    id: 'victor',
    name: 'VICTOR STERLING',
    role: 'Hedge Fund Magnate · Suspect',
    avatar: 'S',
    x: -22.5,
    z: -26.2,
    rotY: 0.25,
    mesh: createCharacter({ shirt: '#f5f5f5', jacket: '#2552a8', tie: '#f4c84a', pants: '#1e2736', skin: '#dfae8c', hair: '#4a433d' })
  }
];

NPCS.forEach((n) => {
  n.mesh.position.set(n.x, n.z < -33 && Math.abs(n.x) < 9 ? 0.2 : 0, n.z);
  n.mesh.rotation.y = n.rotY;
  scene.add(n.mesh);
});

applyTimeOfDay();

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
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        foundClues: [...state.foundClues],
        foundPineapples: [...state.foundPineapples],
        solvedDeductions: [...state.solvedDeductions],
        caseSolved: state.caseSolved,
        activeChar: state.activeChar,
        timeModeIdx
      })
    );
  } catch (_) {}
}

function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    state.foundClues = new Set(data.foundClues || []);
    state.foundPineapples = new Set(data.foundPineapples || []);
    state.solvedDeductions = new Set(data.solvedDeductions || []);
    state.caseSolved = !!data.caseSolved;
    if (data.activeChar === 'gus' || data.activeChar === 'shawn') state.activeChar = data.activeChar;
    if (typeof data.timeModeIdx === 'number') timeModeIdx = data.timeModeIdx % TIME_MODES.length;
    syncWorldCollectibles();
    applyTimeOfDay();
    return true;
  } catch (_) {
    return false;
  }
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
  portrait.textContent = isShawn ? 'S' : 'G';
  portrait.classList.toggle('gus', !isShawn);
  document.getElementById('characterName').textContent = isShawn ? 'SHAWN SPENCER' : 'BURTON "GUS" GUSTER';
  document.getElementById('characterTrait').textContent = isShawn
    ? 'Hyper-observant · questionable methods'
    : 'Super Sniffer · pharmaceutical brain';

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
  const pineCount = state.foundPineapples.size;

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
  document.getElementById('hornHintPill').classList.toggle('hidden', !state.driving);

  updateCharacterUI();
}

function updateDistrictTag(pos) {
  let district = 'DOWNTOWN SANTA BARBARA';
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
// EVIDENCE CORKBOARD (B) & PSYCHIC REVEAL
// ============================================
function renderBoard() {
  const cluesEl = document.getElementById('boardCluesList');
  cluesEl.innerHTML = '';

  CLUES.forEach((c) => {
    const unlocked = state.foundClues.has(c.id);
    const selected = state.selectedBoardClues.includes(c.id);
    const btn = document.createElement('button');
    btn.className = `clue-card${unlocked ? '' : ' locked'}${selected ? ' selected' : ''}`;
    btn.disabled = !unlocked;
    btn.innerHTML = unlocked
      ? `<div class="clue-loc">${c.location}</div><div class="clue-name">${c.name}</div><div class="clue-fact">${c.fact}</div>`
      : `<div class="clue-loc">${c.location}</div><div class="clue-name">??? UNDISCOVERED CLUE</div><div class="clue-fact">Explore this area with Shawn’s Vision or Gus’s Super Sniffer.</div>`;
    if (unlocked) {
      btn.onclick = () => {
        audio.playClick();
        const idx = state.selectedBoardClues.indexOf(c.id);
        if (idx >= 0) state.selectedBoardClues.splice(idx, 1);
        else {
          if (state.selectedBoardClues.length >= 2) state.selectedBoardClues.shift();
          state.selectedBoardClues.push(c.id);
        }
        renderBoard();
      };
    }
    cluesEl.appendChild(btn);
  });

  const pairInfo = document.getElementById('selectedPairInfo');
  const linkBtn = document.getElementById('btnLinkClues');
  if (state.selectedBoardClues.length === 0) {
    pairInfo.textContent = 'Select two related clues to connect a red-string theory…';
    linkBtn.disabled = true;
  } else if (state.selectedBoardClues.length === 1) {
    const c1 = CLUES.find((c) => c.id === state.selectedBoardClues[0]);
    pairInfo.textContent = `Selected: ${c1.name} — pick one more clue.`;
    linkBtn.disabled = true;
  } else {
    const c1 = CLUES.find((c) => c.id === state.selectedBoardClues[0]);
    const c2 = CLUES.find((c) => c.id === state.selectedBoardClues[1]);
    pairInfo.textContent = `Link "${c1.name}" + "${c2.name}"?`;
    linkBtn.disabled = false;
  }

  // Deductions list
  const dedEl = document.getElementById('deductionsList');
  dedEl.innerHTML = '';
  DEDUCTIONS.forEach((d) => {
    const solved = state.solvedDeductions.has(d.id);
    const div = document.createElement('div');
    div.className = `deduction-item${solved ? ' solved' : ''}`;
    div.innerHTML = solved
      ? `<strong>✓ ${d.title}</strong><p>${d.summary}</p>`
      : `<strong>○ ${d.title} (LOCKED)</strong><p>Connect two matching pieces of evidence to prove this theory.</p>`;
    dedEl.appendChild(div);
  });

  // Suspects list
  const suspEl = document.getElementById('suspectsList');
  suspEl.innerHTML = SUSPECTS.map((s) => `<div><b>${s.name}</b> — ${s.status}</div>`).join('');

  document.getElementById('boardStat').textContent = `${state.solvedDeductions.size} / ${DEDUCTIONS.length} Deductions Solved`;
  const revealBtn = document.getElementById('btnStartReveal');
  revealBtn.classList.toggle('hidden', state.solvedDeductions.size < DEDUCTIONS.length || state.caseSolved);
}

function tryConnectClues() {
  if (state.selectedBoardClues.length !== 2) return;
  const [a, b] = state.selectedBoardClues;
  const match = DEDUCTIONS.find(
    (d) => (d.pair[0] === a && d.pair[1] === b) || (d.pair[0] === b && d.pair[1] === a)
  );
  if (match) {
    if (state.solvedDeductions.has(match.id)) {
      showToast('Already connected that theory!');
    } else {
      state.solvedDeductions.add(match.id);
      audio.playDeductionSolved();
      showToast(`RED STRING DEDUCTION · ${match.title}`);
      saveGame();
    }
    state.selectedBoardClues = [];
    renderBoard();
    updateHUD();
  } else {
    audio.playError();
    showToast('Hmm, Gus says those two clues don’t connect directly. Try another pair!');
    state.selectedBoardClues = [];
    renderBoard();
  }
}

function startPsychicReveal() {
  closeAllModals();
  state.revealStep = 0;
  state.revealMistakes = 0;
  renderRevealStep();
  document.getElementById('revealOverlay').classList.remove('hidden');
  audio.playVisionToggle(true, false);
}

function renderRevealStep() {
  const step = REVEAL_STEPS[state.revealStep];
  document.getElementById('revealStepLabel').textContent = `STEP ${state.revealStep + 1} OF ${REVEAL_STEPS.length}`;
  document.getElementById('revealSpeaker').textContent = step.speaker;
  document.getElementById('revealPrompt').textContent = step.prompt;
  const fb = document.getElementById('revealFeedback');
  fb.classList.add('hidden');
  fb.classList.remove('good');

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
        audio.playDeductionSolved();
        choicesEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
        setTimeout(() => {
          state.revealStep++;
          if (state.revealStep >= REVEAL_STEPS.length) {
            finishCase();
          } else {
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

function finishCase() {
  document.getElementById('revealOverlay').classList.add('hidden');
  state.caseSolved = true;
  saveGame();
  updateHUD();
  audio.playVictory();
  spawnBurst(getActiveActor().position, '#f4c84a', 40, 7);
  spawnBurst(getActiveActor().position, '#4fd1be', 30, 6);

  const accuracy = Math.max(40, Math.round((3 / (3 + state.revealMistakes)) * 100));
  const grade = state.revealMistakes === 0 && state.foundPineapples.size >= 3 ? 'S+' : state.revealMistakes === 0 ? 'S' : state.revealMistakes <= 1 ? 'A' : 'B';

  document.getElementById('vGrade').textContent = grade;
  document.getElementById('vClues').textContent = `${state.foundClues.size} / ${CLUES.length}`;
  document.getElementById('vPineapples').textContent = `${state.foundPineapples.size} / ${PINEAPPLES.length}`;
  document.getElementById('vAccuracy').textContent = `${accuracy}%`;
  document.getElementById('victorySummary').textContent =
    'Victor Sterling is in S.B.P.D. custody, the emerald necklace was recovered from Marina Slip #4B, and Lassiter had to admit—quietly—that Psych got it right again.';

  document.getElementById('victoryOverlay').classList.remove('hidden');
}

// ============================================
// MEMORY LOG OVERLAY (R)
// ============================================
function renderMemoryLog() {
  const c = CLUES[state.memoryIndex];
  const unlocked = state.foundClues.has(c.id);
  document.getElementById('visionStage').textContent = `SHAWN'S RECALL · 0${state.memoryIndex + 1}`;
  document.getElementById('visionLocation').textContent = c.location;
  document.getElementById('visionHeadline').textContent = unlocked ? c.headline : 'Unexamined Lead';
  document.getElementById('visionDescription').textContent = unlocked
    ? c.desc
    : 'Track down this micro-clue in Santa Barbara using Shawn’s 3D Vision (V) or Gus’s Super Sniffer (V).';
  document.getElementById('visionClue').textContent = unlocked
    ? c.fact
    : `Hint: Search around ${c.location}.`;

  const gusEl = document.getElementById('visionGusNote');
  if (unlocked) {
    gusEl.textContent = c.gusInsight;
    gusEl.classList.remove('hidden');
  } else {
    gusEl.classList.add('hidden');
  }
  document.getElementById('visionCount').textContent = `${state.memoryIndex + 1} / ${CLUES.length}`;
}

// ============================================
// INTERACTIONS
// ============================================
function getActiveActor() {
  if (state.driving) return car;
  return state.activeChar === 'shawn' ? shawnMesh : gusMesh;
}

function getPartnerActor() {
  return state.activeChar === 'shawn' ? gusMesh : shawnMesh;
}

function buildInteractables() {
  const list = [];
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
    list.push({ type: 'npc', ref: n, label: `Talk to ${n.name}`, x: n.x, z: n.z });
  });
  list.push({
    type: 'car',
    label: state.driving ? 'Exit the Blueberry' : 'Drive the Blueberry',
    x: car.position.x,
    z: car.position.z
  });
  list.push({ type: 'office', label: 'Psych Office & Case Board', x: -34, z: 8.6 });
  return list;
}

function interact() {
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) return;
  if (state.driving) {
    // Exit Blueberry
    state.driving = false;
    state.carSpeed = 0;
    audio.stopEngine();
    const exitPos = car.position.clone().add(new THREE.Vector3(2.4, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y));
    const safeX = world.isBlocked(exitPos.x, exitPos.z) ? car.position.x : exitPos.x;
    const safeZ = world.isBlocked(exitPos.x, exitPos.z) ? car.position.z + 2.5 : exitPos.z;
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
    showToast(`🍍 GOLDEN PINEAPPLE FOUND! (${state.foundPineapples.size} / ${PINEAPPLES.length})`);
    openDialogue({
      speaker: state.activeChar === 'shawn' ? 'SHAWN' : 'GUS',
      role: 'Psych Detective Agency',
      text:
        state.activeChar === 'shawn'
          ? `Should I slice this up for the road? (${state.foundPineapples.size} of ${PINEAPPLES.length} Santa Barbara pineapples found!)`
          : `Wait—why are there golden pineapples hidden all over Santa Barbara? (${state.foundPineapples.size} / ${PINEAPPLES.length})`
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
      saveGame();
      updateHUD();
    }
    const isShawn = state.activeChar === 'shawn';
    openDialogue([
      {
        speaker: isShawn ? 'SHAWN' : 'GUS',
        role: isShawn ? 'Lead “Psychic” Detective' : 'Super Sniffer & Research',
        text: isShawn ? c.shawnLine : c.gusLine
      },
      {
        speaker: isShawn ? 'GUS' : 'SHAWN',
        role: isShawn ? 'Research & Reality Check' : 'Lead “Psychic” Detective',
        text: isShawn ? c.gusInsight : `I’ve heard it both ways, Gus. Added "${c.name}" to the Case Board (B)!`
      }
    ]);
    return;
  }

  if (o.type === 'office') {
    audio.playClick();
    openBoard();
    return;
  }

  if (o.type === 'npc') {
    handleNpcDialogue(o.ref);
  }
}

function handleNpcDialogue(npc) {
  const clues = state.foundClues.size;
  const deds = state.solvedDeductions.size;

  if (npc.id === 'vick') {
    if (state.caseSolved) {
      openDialogue({ speaker: npc.name, role: npc.role, avatar: npc.avatar, text: 'Excellent work on the Sterling case, gentlemen. Enjoy the Santa Barbara sunshine—and try not to invoice us for smoothies.' });
    } else if (deds >= DEDUCTIONS.length) {
      startPsychicReveal();
    } else {
      openDialogue([
        { speaker: npc.name, role: npc.role, avatar: npc.avatar, text: `Mr. Spencer, Mr. Guster. A $250,000 emerald necklace vanished from Stearns Wharf. You have ${clues} of ${CLUES.length} clues and ${deds} of ${DEDUCTIONS.length} deductions ready.` },
        { speaker: npc.name, role: npc.role, avatar: npc.avatar, text: 'Bring me three solid red-string deductions on your Evidence Board (B), and I’ll let you present your “psychic” theory before Lassiter makes an arrest.' }
      ]);
    }
    return;
  }

  if (npc.id === 'lassie') {
    openDialogue({
      speaker: npc.name,
      role: npc.role,
      avatar: npc.avatar,
      text: state.caseSolved
        ? 'Don’t get smug, Spencer. I was ten seconds away from pulling Sterling’s insurance records myself.'
        : 'Stay off my crime scene, Spencer! Obviously the gallery assistant took the emeralds—and no, you cannot read the harbor dispatch sheet I left on my cruiser hood!'
    });
    return;
  }

  if (npc.id === 'juliet') {
    openDialogue({
      speaker: npc.name,
      role: npc.role,
      avatar: npc.avatar,
      text: state.caseSolved
        ? 'That Tahitian sandalwood callout was brilliant, Gus! Seriously, how do you know every cologne ever made?'
        : 'Hi Shawn, hi Gus! Keep an eye on the sandy beach right under the pier and Harbor Breeze Cafe—Victor Sterling was pacing over there right after the gala.'
    });
    return;
  }

  if (npc.id === 'marina') {
    openDialogue({
      speaker: npc.name,
      role: npc.role,
      avatar: npc.avatar,
      text: clues < 2
        ? 'I swear I didn’t take the necklace! I only stepped away from the display table for five minutes, and when I came back, someone in a bright blue velvet jacket was hurrying away from the railing!'
        : 'Wait—you found a cobalt velvet fiber AND a damp loafer print? The only person at the charity gala wearing a cobalt velvet blazer was Victor Sterling!'
    });
    return;
  }

  if (npc.id === 'sal') {
    openDialogue({
      speaker: npc.name,
      role: npc.role,
      avatar: npc.avatar,
      text: 'Aye, I saw somethin’ odd at 2:15 sharp. A sleek little dinghy slid right under the pier pilings with its running lights off—then zoomed back toward Marina Slip 4B!'
    });
    return;
  }

  if (npc.id === 'victor') {
    openDialogue({
      speaker: npc.name,
      role: npc.role,
      avatar: npc.avatar,
      text: state.activeChar === 'gus'
        ? 'Excuse me—why are you sniffing my lapel?! Yes, it is limited-edition Tahitian sandalwood. And no, I have never dropped a marina keycard on the beach!'
        : 'I’m a victim here! I was right here at Harbor Breeze Cafe taking a crucial call between 2:10 and 2:25. Stop poking around my patio table!'
    });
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
    !document.getElementById('helpOverlay').classList.contains('hidden')
  );
}

function closeAllModals() {
  ['visionOverlay', 'boardOverlay', 'helpOverlay', 'mapOverlay'].forEach((id) => {
    document.getElementById(id).classList.add('hidden');
  });
}

function openBoard() {
  closeAllModals();
  renderBoard();
  document.getElementById('boardOverlay').classList.remove('hidden');
}

function toggleAbility() {
  if (!state.started || state.dialogueOpen || state.driving || isAnyModalOpen()) {
    if (state.driving) showToast('Park the Blueberry first to use Vision / Super Sniffer!');
    return;
  }
  if (state.activeChar === 'shawn') {
    state.visionActive = !state.visionActive;
    state.snifferActive = false;
    audio.playVisionToggle(state.visionActive, false);
    if (state.visionActive) showToast("SHAWN'S VISION · Golden beacons highlight unfound clues!");
  } else {
    state.snifferActive = !state.snifferActive;
    state.visionActive = false;
    audio.playVisionToggle(state.snifferActive, true);
    if (state.snifferActive) showToast("GUS'S SUPER SNIFFER · Tracking scented clues in 3D!");
  }
  updateCharacterUI();
}

function switchPartner() {
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) return;
  state.activeChar = state.activeChar === 'shawn' ? 'gus' : 'shawn';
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
// INPUT HANDLING (Keyboard + Mouse Orbit + Touch)
// ============================================
const keys = {};
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) {
    e.preventDefault();
  }
  if (!state.started) return;
  if (k === 'escape') {
    closeAllModals();
    if (state.dialogueOpen) nextDialogue();
    return;
  }
  if ((k === 'enter' || k === ' ') && state.dialogueOpen) {
    nextDialogue();
    return;
  }
  if (k === 'e') interact();
  else if (k === 'v') toggleAbility();
  else if (k === 'tab') switchPartner();
  else if (k === 'b') {
    const el = document.getElementById('boardOverlay');
    if (el.classList.contains('hidden')) openBoard();
    else el.classList.add('hidden');
  } else if (k === 'r') {
    const el = document.getElementById('visionOverlay');
    if (el.classList.contains('hidden')) {
      closeAllModals();
      renderMemoryLog();
      el.classList.remove('hidden');
    } else el.classList.add('hidden');
  } else if (k === 'm') {
    document.getElementById('mapOverlay').classList.toggle('hidden');
  } else if (k === 't') {
    timeModeIdx = (timeModeIdx + 1) % TIME_MODES.length;
    applyTimeOfDay();
    showToast(`TIME OF DAY · ${TIME_MODES[timeModeIdx].name}`);
    saveGame();
  } else if (k === 'h' && state.driving) {
    audio.playHorn();
    showToast('BEEP BEEP! 🚙');
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Mouse drag camera orbit + scroll zoom
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
canvas.addEventListener('pointerdown', (e) => {
  isDragging = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});
window.addEventListener('pointerup', () => (isDragging = false));
window.addEventListener('pointermove', (e) => {
  if (!isDragging || !state.started) return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  state.camYaw -= dx * 0.0055;
  state.camPitch = THREE.MathUtils.clamp(state.camPitch + dy * 0.004, 0.16, 0.92);
});
canvas.addEventListener(
  'wheel',
  (e) => {
    state.camDist = THREE.MathUtils.clamp(state.camDist + e.deltaY * 0.008, 6, 20);
  },
  { passive: true }
);

// Mobile Virtual Joystick
const joyInput = { x: 0, y: 0 };
if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
  document.getElementById('mobileControls').classList.remove('hidden');
  const zone = document.getElementById('joystickZone');
  const knob = document.getElementById('joystickKnob');
  let touchId = null;

  const updateJoy = (clientX, clientY) => {
    const rect = zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const maxR = 36;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const nx = (Math.cos(angle) * clamped) / maxR;
    const ny = (Math.sin(angle) * clamped) / maxR;
    joyInput.x = nx;
    joyInput.y = ny;
    knob.style.transform = `translate(${nx * maxR}px, ${ny * maxR}px)`;
  };

  zone.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const t = e.changedTouches[0];
    touchId = t.identifier;
    updateJoy(t.clientX, t.clientY);
  });
  zone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === touchId) updateJoy(t.clientX, t.clientY);
    }
  });
  const resetJoy = () => {
    touchId = null;
    joyInput.x = 0;
    joyInput.y = 0;
    knob.style.transform = 'translate(0, 0)';
  };
  zone.addEventListener('touchend', resetJoy);
  zone.addEventListener('touchcancel', resetJoy);

  document.getElementById('mobInteract').onclick = interact;
  document.getElementById('mobAbility').onclick = toggleAbility;
  document.getElementById('mobSwitch').onclick = switchPartner;
  document.getElementById('mobBoard').onclick = openBoard;
}

// ============================================
// UI BUTTON WIRING
// ============================================
const hasSave = !!localStorage.getItem(SAVE_KEY);
if (hasSave) document.getElementById('btnContinueGame').classList.remove('hidden');

function beginPlay(resume = false) {
  audio.init();
  if (resume) loadGame();
  state.started = true;
  document.getElementById('titleOverlay').classList.add('hidden');
  updateHUD();
  if (!resume) {
    openDialogue([
      {
        speaker: 'GUS',
        role: 'Pharmaceutical Rep & Partner',
        avatar: 'G',
        text: 'Shawn, Chief Vick just called—a $250,000 emerald necklace vanished from Stearns Wharf! Please, let’s actually inspect the clues before you start waving your hands at your temple.'
      },
      {
        speaker: 'SHAWN',
        role: 'Lead “Psychic” Detective',
        avatar: 'S',
        text: 'Relax, Gus! We’ve got the Blueberry right here, my Vision (V) is razor sharp, and your Super Sniffer (TAB then V) is practically a superpower. Let’s hit the pier!'
      }
    ]);
  }
}

document.getElementById('btnStartGame').onclick = () => {
  localStorage.removeItem(SAVE_KEY);
  state.foundClues.clear();
  state.foundPineapples.clear();
  state.solvedDeductions.clear();
  state.caseSolved = false;
  syncWorldCollectibles();
  beginPlay(false);
};
document.getElementById('btnContinueGame').onclick = () => beginPlay(true);
document.getElementById('switchBtn').onclick = switchPartner;
document.getElementById('visionBtn').onclick = toggleAbility;
document.getElementById('boardBtn').onclick = openBoard;
document.getElementById('closeBoard').onclick = () => document.getElementById('boardOverlay').classList.add('hidden');
document.getElementById('btnLinkClues').onclick = tryConnectClues;
document.getElementById('btnStartReveal').onclick = startPsychicReveal;
document.getElementById('memoryBtn').onclick = () => {
  closeAllModals();
  renderMemoryLog();
  document.getElementById('visionOverlay').classList.remove('hidden');
};
document.getElementById('visionPrev').onclick = () => {
  state.memoryIndex = (state.memoryIndex - 1 + CLUES.length) % CLUES.length;
  renderMemoryLog();
};
document.getElementById('visionNext').onclick = () => {
  state.memoryIndex = (state.memoryIndex + 1) % CLUES.length;
  renderMemoryLog();
};
document.getElementById('closeVision').onclick = () => document.getElementById('visionOverlay').classList.add('hidden');
document.getElementById('mapBtn').onclick = () => document.getElementById('mapOverlay').classList.toggle('hidden');
document.getElementById('cornerMinimap').onclick = () => document.getElementById('mapOverlay').classList.toggle('hidden');
document.getElementById('closeMap').onclick = () => document.getElementById('mapOverlay').classList.add('hidden');
document.getElementById('helpBtn').onclick = () => document.getElementById('helpOverlay').classList.remove('hidden');
document.getElementById('closeHelp').onclick = () => document.getElementById('helpOverlay').classList.add('hidden');
document.getElementById('dialogueContinue').onclick = nextDialogue;
document.getElementById('hornHintPill').onclick = () => {
  if (state.driving) audio.playHorn();
};
document.getElementById('timeBtn').onclick = () => {
  timeModeIdx = (timeModeIdx + 1) % TIME_MODES.length;
  applyTimeOfDay();
  showToast(`TIME OF DAY · ${TIME_MODES[timeModeIdx].name}`);
  saveGame();
};
document.getElementById('audioBtn').onclick = () => {
  audio.init();
  const on = audio.toggle();
  document.getElementById('audioBtn').textContent = on ? '🔊' : '🔇';
};
document.getElementById('btnFreeRoam').onclick = () => {
  document.getElementById('victoryOverlay').classList.add('hidden');
  showToast('FREE ROAM UNLOCKED · Try Sunset mode (T) & find all 5 Pineapples!');
};
document.getElementById('btnReplayCase').onclick = () => {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
};
document.getElementById('btnResetSave').onclick = () => {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
};

// ============================================
// MAIN UPDATE & ANIMATION LOOP
// ============================================
const clock = new THREE.Clock();
let elapsed = 0;

function updateMovement(dt) {
  if (!state.started || state.dialogueOpen || isAnyModalOpen()) {
    audio.updateEngine(false, 0);
    return;
  }

  const fwd = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - joyInput.y;
  const right = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + joyInput.x;

  if (state.driving) {
    const drifting = !!keys[' '];
    const accel = 22;
    const maxSpeed = 19;
    if (Math.abs(fwd) > 0.05) {
      state.carSpeed += fwd * accel * dt;
    } else {
      state.carSpeed *= Math.pow(drifting ? 0.14 : 0.28, dt * 3);
    }
    state.carSpeed = THREE.MathUtils.clamp(state.carSpeed, -8, maxSpeed);
    if (Math.abs(state.carSpeed) < 0.08 && Math.abs(fwd) < 0.05) state.carSpeed = 0;

    // Steering
    const turnRate = (drifting ? 3.0 : 2.15) * (state.carSpeed >= 0 ? 1 : -1);
    if (Math.abs(state.carSpeed) > 0.35 && Math.abs(right) > 0.05) {
      car.rotation.y -= right * turnRate * dt;
    }
    state.carSteer = THREE.MathUtils.lerp(state.carSteer, -right * 0.42, 0.2);

    const dx = Math.sin(car.rotation.y) * state.carSpeed * dt;
    const dz = Math.cos(car.rotation.y) * state.carSpeed * dt;
    const nx = car.position.x + dx;
    const nz = car.position.z + dz;

    if (!world.isBlocked(nx, nz, 1.35)) {
      car.position.x = nx;
      car.position.z = nz;
    } else {
      state.carSpeed *= -0.35;
      audio.playError();
    }

    // Pier elevation
    car.position.y = car.position.z < -33.5 && Math.abs(car.position.x) < 8.5 ? 0.24 : 0.04;

    // Wheel spin, steer, chassis lean & brake lights
    car.userData.wheels.forEach((w) => (w.rotation.x += state.carSpeed * dt * 2.1));
    car.userData.frontPivots.forEach((p) => (p.rotation.y = state.carSteer));
    car.userData.chassis.rotation.z = THREE.MathUtils.lerp(
      car.userData.chassis.rotation.z,
      right * (state.carSpeed / maxSpeed) * 0.08,
      0.15
    );
    car.userData.taillightMat.emissiveIntensity = fwd < -0.1 || drifting ? 1.8 : 0.25;

    if (drifting && Math.abs(state.carSpeed) > 6 && Math.random() < 0.45) {
      spawnBurst(car.position, '#dfd8c8', 1, 1.4);
    }

    const mph = Math.round(Math.abs(state.carSpeed) * 2.4);
    document.getElementById('carSpeedLabel').textContent = mph > 0 ? `${mph} MPH` : 'IDLE';
    audio.updateEngine(true, state.carSpeed / maxSpeed);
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

      const sprint = keys.shift ? 1.42 : 1.0;
      const speed = 6.2 * sprint;
      moveSpeed = speed;

      const nx = actor.position.x + dir.x * speed * dt;
      const nz = actor.position.z + dir.z * speed * dt;
      if (!world.isBlocked(nx, actor.position.z, 0.55)) actor.position.x = nx;
      if (!world.isBlocked(actor.position.x, nz, 0.55)) actor.position.z = nz;

      const targetYaw = Math.atan2(dir.x, dir.z);
      let diff = targetYaw - actor.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      actor.rotation.y += diff * Math.min(1, dt * 12);

      // Footstep audio
      state.stepTimer -= dt;
      if (state.stepTimer <= 0) {
        const surf = actor.position.z < -34 && Math.abs(actor.position.x) < 9 ? 'wood' : actor.position.z < -28 ? 'sand' : 'concrete';
        audio.playStep(surf);
        state.stepTimer = keys.shift ? 0.26 : 0.36;
      }
    }

    actor.position.y = actor.position.z < -33.5 && Math.abs(actor.position.x) < 8.5 ? 0.22 : 0;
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
      if (!world.isBlocked(px, pz, 0.5)) {
        partner.position.x = px;
        partner.position.z = pz;
      }
      partner.rotation.y = Math.atan2(toActor.x, toActor.z);
    }
    partner.position.y = partner.position.z < -33.5 && Math.abs(partner.position.x) < 8.5 ? 0.22 : 0;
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
    hint.innerHTML = `<kbd>E</kbd> ${best.label}`;
    hint.classList.add('visible');
  } else {
    hint.classList.remove('visible');
  }
}

function updateCamera() {
  if (!state.started) {
    // Cinematic slow pan over Santa Barbara on Title Screen
    const a = elapsed * 0.14;
    camera.position.set(Math.sin(a) * 28, 16, -24 + Math.cos(a) * 26);
    camera.lookAt(0, 2, -32);
    return;
  }

  const target = getActiveActor();
  if (state.driving && !isDragging) {
    // Smoothly align camera behind Blueberry when driving
    const desiredYaw = car.rotation.y + Math.PI;
    let diff = desiredYaw - state.camYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    state.camYaw += diff * 0.055;
  }

  const dist = state.driving ? state.camDist * 1.18 : state.camDist;
  const offset = new THREE.Vector3(
    Math.sin(state.camYaw) * Math.cos(state.camPitch) * dist,
    Math.sin(state.camPitch) * dist + 1.4,
    Math.cos(state.camYaw) * Math.cos(state.camPitch) * dist
  );

  const desiredPos = target.position.clone().add(offset);
  camera.position.lerp(desiredPos, 0.12);
  camera.lookAt(target.position.x, target.position.y + 1.4, target.position.z);
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  updateMovement(dt);
  world.updateWorld(dt, elapsed, state.visionActive, state.snifferActive);

  // Subtle NPC idle breathing
  NPCS.forEach((n) => animateCharacter(n.mesh, dt, 0, elapsed));

  updateParticles(dt);
  updateCamera();
  updateNearbyPrompt();

  const activeActor = getActiveActor();
  if (state.started) {
    updateDistrictTag(activeActor.position);
    minimap.draw(
      {
        clues: CLUES,
        foundClues: state.foundClues,
        npcs: NPCS,
        carPos: car.position,
        playerPos: activeActor.position,
        playerYaw: activeActor.rotation.y
      },
      elapsed
    );
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateHUD();
animate();
