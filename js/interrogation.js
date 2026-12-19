// L.A. Noire-style interrogation: a close two-shot of the suspect, their statements, and three moves:
// Question (next statement), Press (push for detail, watch the tells), Present Evidence (catch a lie with a
// card from your notebook). Gus can cut in once per interrogation. Three wrong presents and they clam up.
import * as THREE from 'three';
import { resetPose } from './characters.js';

const $ = (id) => document.getElementById(id);

export function createInterrogation({ scene, camera, audio, settings, onCaught, onWrong, onEnd, getEvidence, getActiveChar, getHero }) {
  const ui = {
    root: $('interrogation'),
    name: $('ixName'),
    role: $('ixRole'),
    avatar: $('ixAvatar'),
    statement: $('ixStatement'),
    reply: $('ixReply'),
    idx: $('ixIndex'),
    strikes: $('ixStrikes'),
    stress: $('ixStress'),
    lie: $('ixLieTag'),
    btnQ: $('ixQuestion'),
    btnP: $('ixPress'),
    btnE: $('ixPresent'),
    btnG: $('ixGus'),
    btnX: $('ixLeave'),
    picker: $('ixPicker'),
    pickerGrid: $('ixPickerGrid'),
    pickerClose: $('ixPickerClose')
  };

  const st = {
    open: false,
    npc: null,
    data: null,
    i: 0,
    strikes: 0,
    stress: 0,
    gusUsed: false,
    pressed: new Set(),
    caught: new Set(),
    dart: 0,
    dartTarget: 0,
    shot: { pos: new THREE.Vector3(), look: new THREE.Vector3() }
  };

  // Sweat drops: a tiny pool of sprites near the suspect's brow
  const sweatMat = new THREE.SpriteMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.85, depthWrite: false });
  const drops = Array.from({ length: 6 }, () => {
    const s = new THREE.Sprite(sweatMat);
    s.scale.set(0.05, 0.08, 1);
    s.visible = false;
    scene.add(s);
    return { s, life: 0, v: 0 };
  });

  const say = (text) => {
    ui.reply.textContent = text;
    ui.reply.classList.remove('hidden');
  };

  function current() {
    return st.data.statements[st.i];
  }

  function render() {
    const s = current();
    const caught = st.caught.has(s.id);
    ui.statement.textContent = `“${caught ? s.truth : s.text}”`;
    ui.statement.classList.toggle('truth', caught);
    ui.idx.textContent = `STATEMENT ${st.i + 1} / ${st.data.statements.length}`;
    ui.strikes.textContent = '✕'.repeat(st.strikes) + '○'.repeat(Math.max(0, 3 - st.strikes));
    ui.strikes.setAttribute('aria-label', `${3 - st.strikes} wrong presents left`);
    ui.lie.textContent = caught ? 'LIE CAUGHT' : st.pressed.has(s.id) && s.lie ? 'SOMETHING’S OFF' : '';
    ui.lie.className = `ix-tag${caught ? ' good' : s.lie && st.pressed.has(s.id) ? ' warn' : ''}`;
    ui.btnG.classList.toggle('hidden', st.gusUsed);
    ui.stress.style.width = `${Math.round(st.stress * 100)}%`;
  }

  function frame(npc, gap = 1.7) {
    // Over-the-shoulder two-shot. The hero steps in on the side they approached from and faces the
    // suspect; the suspect turns to face the hero; the camera sits behind and beside the hero.
    const p = npc.mesh.position;
    const hero = getHero && getHero();
    const yaw = npc.mesh.rotation.y;
    const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    if (hero) {
      const d = new THREE.Vector3(hero.position.x - p.x, 0, hero.position.z - p.z);
      if (d.lengthSq() > 0.01) dir.copy(d.normalize());
      hero.position.set(p.x + dir.x * gap, hero.position.y, p.z + dir.z * gap);
      hero.rotation.y = Math.atan2(-dir.x, -dir.z);
      resetPose(hero);
    }
    st.npcYaw = yaw;
    npc.mesh.rotation.y = Math.atan2(dir.x, dir.z);
    resetPose(npc.mesh);
    const side = new THREE.Vector3(dir.z, 0, -dir.x);
    st.shot.pos.copy(p).addScaledVector(dir, Math.max(3.3, gap + 1.4)).addScaledVector(side, 1.3).setY(p.y + 1.85);
    st.shot.look.copy(p).setY(p.y + 1.5).addScaledVector(side, 0.15);
  }

  function open(npc, data, opts = {}) {
    st.open = true;
    st.npc = npc;
    st.data = data;
    st.i = 0;
    st.strikes = 0;
    st.stress = 0.15;
    st.gusUsed = false;
    st.pressed = new Set();
    // Sweat drops live in the suspect's current scene (outdoors or an interior)
    const host = npc.mesh.parent || scene;
    drops.forEach((d) => d.s.parent !== host && host.add(d.s));
    frame(npc, opts.gap);
    ui.name.textContent = data.name;
    ui.role.textContent = npc.role || '';
    ui.avatar.textContent = npc.avatar || '?';
    ui.root.classList.remove('hidden');
    document.body.classList.add('in-interrogation');
    say(data.intro);
    render();
    audio.playSting && audio.playSting('tension');
  }

  function close(reason) {
    if (!st.open) return;
    st.open = false;
    ui.root.classList.add('hidden');
    ui.picker.classList.add('hidden');
    document.body.classList.remove('in-interrogation');
    drops.forEach((d) => (d.s.visible = false));
    const u = st.npc && st.npc.mesh.userData;
    if (u && u.headGroup) u.headGroup.rotation.y = 0;
    if (st.npc && typeof st.npcYaw === 'number') st.npc.mesh.rotation.y = st.npcYaw;
    if (u && u.leftArm) {
      u.leftArm.rotation.z = 0;
      u.rightArm.rotation.z = 0;
    }
    onEnd && onEnd({ id: st.npc.id, reason, strikes: st.strikes });
  }

  function question() {
    st.i = (st.i + 1) % st.data.statements.length;
    ui.reply.classList.add('hidden');
    st.stress = Math.max(0.1, st.stress - 0.05);
    audio.playClick();
    render();
  }

  function press() {
    const s = current();
    st.pressed.add(s.id);
    say(st.caught.has(s.id) ? 'I already told you the truth about that!' : s.press);
    if (s.lie && !st.caught.has(s.id)) st.stress = Math.min(1, st.stress + 0.25);
    audio.playDialogueBlip && audio.playDialogueBlip(st.data.name);
    render();
  }

  function present(cardId, cardTitle) {
    ui.picker.classList.add('hidden');
    const s = current();
    if (s.lie && !st.caught.has(s.id) && s.caughtBy.includes(cardId)) {
      st.caught.add(s.id);
      st.stress = Math.min(1, st.stress + 0.35);
      say(`“${cardTitle}.” …${s.truth}`);
      audio.playSting ? audio.playSting('caught') : audio.playDeductionSolved();
      onCaught && onCaught(s, cardId);
      render();
      if (st.data.statements.filter((x) => x.lie).every((x) => st.caught.has(x.id))) {
        setTimeout(() => say(`${st.data.outro} (Every lie caught.)`), 900);
      }
      return;
    }
    st.strikes++;
    audio.playError();
    onWrong && onWrong(s, cardId);
    say(st.strikes >= 3 ? `${st.data.outro}` : s.lie ? 'That proves nothing. Are we done here?' : 'That’s… true, actually. What’s your point?');
    st.stress = Math.max(0.05, st.stress - 0.15);
    render();
    if (st.strikes >= 3) setTimeout(() => close('clammed'), 1400);
  }

  function openPicker() {
    const ev = getEvidence();
    ui.pickerGrid.innerHTML = '';
    if (!ev.length) {
      const p = document.createElement('p');
      p.className = 'nb-empty';
      p.textContent = 'Your notebook is empty. Find clues, scrub Shawn’s Vision timeline, or follow Gus’s scent trails first.';
      ui.pickerGrid.appendChild(p);
    }
    ev.forEach((c) => {
      const b = document.createElement('button');
      b.className = `ix-ev k-${c.kind}`;
      b.type = 'button';
      if (c.img) {
        const img = document.createElement('img');
        img.src = c.img;
        img.alt = '';
        b.appendChild(img);
      }
      const t = document.createElement('b');
      t.textContent = c.title;
      b.appendChild(t);
      if (c.sub) {
        const sm = document.createElement('small');
        sm.textContent = c.sub;
        b.appendChild(sm);
      }
      b.onclick = () => present(c.id, c.title);
      ui.pickerGrid.appendChild(b);
    });
    ui.picker.classList.remove('hidden');
  }

  function gus() {
    if (st.gusUsed) return;
    st.gusUsed = true;
    const lines = st.data.gusLines || [];
    const line = lines[Math.floor(Math.random() * lines.length)] || 'Did you hear about Pluto? That’s messed up.';
    say(`GUS: ${line}`);
    st.stress = Math.min(1, st.stress + 0.1);
    render();
  }

  ui.btnQ.onclick = question;
  ui.btnP.onclick = press;
  ui.btnE.onclick = openPicker;
  ui.btnG.onclick = gus;
  ui.btnX.onclick = () => close('left');
  ui.pickerClose.onclick = () => ui.picker.classList.add('hidden');

  // Nervous tells: eye darts (head yaw), raised shoulders, sweat. Stronger while a lie is on the table.
  function update(dt, elapsed) {
    if (!st.open) return;
    const s = current();
    const lying = s.lie && !st.caught.has(s.id);
    const target = Math.min(1, st.stress + (lying ? 0.2 : 0));
    const u = st.npc.mesh.userData;
    st.dart -= dt;
    if (st.dart <= 0) {
      st.dartTarget = (Math.random() - 0.5) * (lying ? 0.9 : 0.3);
      st.dart = lying ? 0.35 + Math.random() * 0.5 : 1 + Math.random() * 1.5;
    }
    if (u.headGroup) u.headGroup.rotation.y += (st.dartTarget - u.headGroup.rotation.y) * Math.min(1, dt * 14);
    if (u.leftArm) {
      const tense = target * 0.35;
      u.leftArm.rotation.z += (-tense - u.leftArm.rotation.z) * Math.min(1, dt * 6);
      u.rightArm.rotation.z += (tense - u.rightArm.rotation.z) * Math.min(1, dt * 6);
    }
    // sweat
    const head = st.npc.mesh.position;
    drops.forEach((d, i) => {
      if (d.life <= 0 && target > 0.5 && Math.random() < dt * target * 3) {
        d.life = 0.9;
        d.v = 0;
        d.s.position.set(head.x + (Math.random() - 0.5) * 0.35, head.y + 2.05, head.z + (Math.random() - 0.5) * 0.35);
        d.s.visible = true;
      }
      if (d.life > 0) {
        d.life -= dt;
        d.v += dt * 2.5;
        d.s.position.y -= d.v * dt;
        if (d.life <= 0) d.s.visible = false;
      }
    });
    if (!settings.reduceMotion) st.shot.pos.y += Math.sin(elapsed * 0.9) * 0.0006; // handheld drift
  }

  return {
    open,
    close,
    update,
    get isOpen() {
      return st.open;
    },
    get shot() {
      return st.shot;
    },
    get caught() {
      return st.caught;
    },
    setCaught(ids) {
      st.caught = new Set(ids);
    },
    st,
    present,
    question,
    press
  };
}
