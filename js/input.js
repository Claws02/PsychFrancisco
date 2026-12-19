// Unified input: keyboard, touch (virtual joystick + action buttons), and Gamepad API (Xbox / PlayStation, standard mapping).
// Gameplay code reads input.move / input.look / input.throttle and subscribes to named actions with input.on().

const KEY_ACTIONS = {
  e: 'interact',
  v: 'ability',
  tab: 'switch',
  b: 'board',
  r: 'memory',
  m: 'map',
  t: 'time',
  h: 'horn',
  q: 'radio',
  p: 'pause',
  escape: 'back',
  enter: 'confirm',
  ' ': 'confirm'
};
const KEY_HOLDS = { ' ': 'drift', shift: 'sprint' };

// Standard gamepad layout indices.
const PAD_ACTIONS = {
  0: 'interact', // A / Cross
  1: 'back', // B / Circle (also handbrake while driving)
  2: 'ability', // X / Square
  3: 'switch', // Y / Triangle
  4: 'memory', // LB / L1
  5: 'board', // RB / R1
  8: 'map', // View / Share
  9: 'pause', // Menu / Options
  11: 'time', // R3
  12: 'horn', // D-pad up
  14: 'radio', // D-pad left
  15: 'time' // D-pad right
};
const PAD_HOLDS = { 1: 'drift', 10: 'sprint' };
const DEAD = 0.18;

const dz = (v) => (Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD));

export function createInput({ joystickZone, joystickKnob } = {}) {
  const listeners = {};
  const keysDown = new Set();
  const heldBy = { key: new Set(), pad: new Set(), touch: new Set() };
  const joy = { x: 0, y: 0 };
  const padPrev = [];
  const api = {
    move: { x: 0, y: 0 }, // x = right, y = forward
    look: { x: 0, y: 0 }, // right stick, -1..1
    throttle: 0, // gamepad triggers: RT - LT
    lastDevice: 'keyboard',
    padConnected: false,
    enabled: true,
    on(action, fn) {
      (listeners[action] ||= []).push(fn);
    },
    emit(action) {
      if (!api.enabled && action !== 'pause' && action !== 'back') return;
      (listeners[action] || []).forEach((fn) => fn());
    },
    held(action) {
      return heldBy.key.has(action) || heldBy.pad.has(action) || heldBy.touch.has(action);
    },
    key(k) {
      return keysDown.has(k);
    },
    clear() {
      keysDown.clear();
      heldBy.key.clear();
      heldBy.touch.clear();
      joy.x = joy.y = 0;
    },
    update,
    bindTouchButtons
  };

  // ---------- Keyboard ----------
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
    api.lastDevice = 'keyboard';
    if (e.repeat) return;
    keysDown.add(k);
    if (KEY_HOLDS[k]) heldBy.key.add(KEY_HOLDS[k]);
    if (KEY_ACTIONS[k]) api.emit(KEY_ACTIONS[k]);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    keysDown.delete(k);
    if (KEY_HOLDS[k]) heldBy.key.delete(KEY_HOLDS[k]);
  });
  window.addEventListener('blur', () => api.clear());

  // ---------- Touch joystick ----------
  if (joystickZone && joystickKnob) {
    let touchId = null;
    const maxR = 40;
    const set = (cx, cy) => {
      const r = joystickZone.getBoundingClientRect();
      let dx = cx - (r.left + r.width / 2);
      let dy = cy - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > maxR) {
        dx = (dx / d) * maxR;
        dy = (dy / d) * maxR;
      }
      joy.x = dx / maxR;
      joy.y = dy / maxR;
      joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const reset = () => {
      touchId = null;
      joy.x = joy.y = 0;
      joystickKnob.style.transform = 'translate(0px, 0px)';
    };
    joystickZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      api.lastDevice = 'touch';
      touchId = e.pointerId;
      try {
        joystickZone.setPointerCapture(e.pointerId);
      } catch (_) {}
      set(e.clientX, e.clientY);
    });
    joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId === touchId) set(e.clientX, e.clientY);
    });
    joystickZone.addEventListener('pointerup', reset);
    joystickZone.addEventListener('pointercancel', reset);
    joystickZone.addEventListener('lostpointercapture', reset);
  }

  // Buttons with data-action fire on tap; data-hold keeps an action held while pressed.
  function bindTouchButtons(root) {
    root.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        api.lastDevice = 'touch';
        api.emit(el.dataset.action);
      });
    });
    root.querySelectorAll('[data-hold]').forEach((el) => {
      const a = el.dataset.hold;
      const down = (e) => {
        e.preventDefault();
        api.lastDevice = 'touch';
        heldBy.touch.add(a);
        el.classList.add('held');
      };
      const up = () => {
        heldBy.touch.delete(a);
        el.classList.remove('held');
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    });
  }

  // ---------- Gamepad ----------
  function readPad() {
    let pads = [];
    try {
      pads = navigator.getGamepads ? navigator.getGamepads() : [];
    } catch (_) {
      pads = [];
    }
    for (const p of pads || []) if (p && p.connected) return p;
    return null;
  }

  // Call once per frame.
  function update() {
    const pad = readPad();
    api.padConnected = !!pad;
    let px = 0,
      py = 0;
    api.look.x = 0;
    api.look.y = 0;
    api.throttle = 0;
    heldBy.pad.clear();
    if (pad) {
      px = dz(pad.axes[0] || 0);
      py = dz(pad.axes[1] || 0);
      api.look.x = dz(pad.axes[2] || 0);
      api.look.y = dz(pad.axes[3] || 0);
      const bv = (i) => {
        const b = pad.buttons[i];
        return b ? (typeof b === 'object' ? b.value || (b.pressed ? 1 : 0) : b) : 0;
      };
      api.throttle = bv(7) - bv(6);
      pad.buttons.forEach((b, i) => {
        const pressed = !!(b && (b.pressed || b.value > 0.5));
        if (pressed && !padPrev[i]) {
          api.lastDevice = 'gamepad';
          if (PAD_ACTIONS[i]) api.emit(PAD_ACTIONS[i]);
        }
        if (pressed && PAD_HOLDS[i]) heldBy.pad.add(PAD_HOLDS[i]);
        padPrev[i] = pressed;
      });
      if (Math.abs(px) + Math.abs(py) + Math.abs(api.look.x) + Math.abs(api.look.y) + Math.abs(api.throttle) > 0) api.lastDevice = 'gamepad';
    }
    const k = (a, b) => (keysDown.has(a) || keysDown.has(b) ? 1 : 0);
    let x = k('d', 'arrowright') - k('a', 'arrowleft') + joy.x + px;
    let y = k('w', 'arrowup') - k('s', 'arrowdown') - joy.y - py;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    api.move.x = api.enabled ? x : 0;
    api.move.y = api.enabled ? y : 0;
  }

  return api;
}
