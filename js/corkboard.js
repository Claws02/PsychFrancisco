// Interactive red-string corkboard (B). Cards for clues (with live Polaroids), micro-clues, reconstructed
// timeline moments, followed scent trails and suspects. Drag a card to arrange it; drop it onto another card
// (or tap one card, then another) to test a connection. Correct pairs pin a theory card between them,
// joined with SVG red string. Pan by dragging the cork, zoom with the wheel or the +/− buttons.
const W = 1000;
const H = 640;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const pairKey = (a, b) => [a, b].sort().join('|');

export function createCorkboard({ root, data, onConnect, onSelect }) {
  const inner = root.querySelector('.cork-inner');
  const svg = root.querySelector('.cork-strings');
  const view = { x: 0, y: 0, s: 1 };
  const positions = {}; // id -> [x, y] in board units (card centre)
  let cards = []; // { id, kind, title, sub, img, el }
  let selected = null;
  let solvedPairs = new Map(); // pairKey -> deduction
  let theoryPos = {};

  // ---------------- view transform
  function fit() {
    const r = root.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H) || 1;
    view.s = Math.max(0.3, Math.min(1.6, s));
    view.x = (r.width - W * view.s) / 2;
    view.y = (r.height - H * view.s) / 2;
    apply();
  }
  function apply() {
    inner.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`;
  }
  function zoom(f, cx, cy) {
    const r = root.getBoundingClientRect();
    cx = cx ?? r.width / 2;
    cy = cy ?? r.height / 2;
    const ns = Math.max(0.3, Math.min(2.2, view.s * f));
    view.x = cx - ((cx - view.x) * ns) / view.s;
    view.y = cy - ((cy - view.y) * ns) / view.s;
    view.s = ns;
    apply();
  }
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const r = root.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false }
  );

  const toBoard = (clientX, clientY) => {
    const r = root.getBoundingClientRect();
    return [(clientX - r.left - view.x) / view.s, (clientY - r.top - view.y) / view.s];
  };

  // ---------------- default layout: suspects across the top, evidence in rows, notes along the bottom
  function defaultPos(card, idx) {
    const byKind = { suspect: [180, 70, 320], clue: [110, 230, 155], micro: [120, 395, 150], event: [90, 545, 115], trail: [700, 395, 150] };
    const [x0, y0, dx] = byKind[card.kind] || [500, 320, 120];
    if (card.kind === 'trail') return [x0 + (idx % 2) * dx, y0 + Math.floor(idx / 2) * 120 - 60];
    return [x0 + idx * dx, y0 + (card.kind === 'event' ? (idx % 2) * 26 : 0)];
  }

  // ---------------- drawing
  function svgEl(tag, attrs) {
    const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  }
  function stringPath(a, b) {
    const mx = (a[0] + b[0]) / 2;
    const my = (a[1] + b[1]) / 2 + Math.min(60, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.12); // gravity sag
    return `M ${a[0]} ${a[1] - 50} Q ${mx} ${my} ${b[0]} ${b[1] - 50}`;
  }
  function drawStrings() {
    svg.innerHTML = '';
    solvedPairs.forEach((d, key) => {
      const [a, b] = key.split('|');
      if (!positions[a] || !positions[b]) return;
      const t = theoryPos[d.id];
      const pa = positions[a];
      const pb = positions[b];
      if (t) {
        svg.appendChild(svgEl('path', { d: stringPath(pa, [t[0], t[1] + 40]), class: 'cork-string' }));
        svg.appendChild(svgEl('path', { d: stringPath([t[0], t[1] + 40], pb), class: 'cork-string' }));
      } else svg.appendChild(svgEl('path', { d: stringPath(pa, pb), class: 'cork-string' }));
    });
  }
  function placeCard(c) {
    const [x, y] = positions[c.id];
    c.el.style.left = `${x}px`;
    c.el.style.top = `${y}px`;
  }

  // ---------------- interaction
  function tryPair(a, b) {
    if (!a || !b || a === b) return;
    const result = onConnect(a, b); // returns deduction or null
    if (result) {
      solvedPairs.set(pairKey(a, b), result);
      const pa = positions[a];
      const pb = positions[b];
      theoryPos[result.id] = theoryPos[result.id] || [Math.min(W - 90, Math.max(90, (pa[0] + pb[0]) / 2)), Math.min(H - 80, Math.max(60, (pa[1] + pb[1]) / 2 + 20))];
      render();
    } else {
      const ea = cards.find((c) => c.id === a)?.el;
      const eb = cards.find((c) => c.id === b)?.el;
      [ea, eb].forEach((e) => {
        if (!e) return;
        e.classList.remove('shake');
        void e.offsetWidth;
        e.classList.add('shake');
      });
    }
  }

  function bindCard(c) {
    let start = null;
    let moved = false;
    c.el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      try {
        c.el.setPointerCapture(e.pointerId);
      } catch (_) {}
      const [bx, by] = toBoard(e.clientX, e.clientY);
      start = { bx, by, ox: positions[c.id][0], oy: positions[c.id][1], cx: e.clientX, cy: e.clientY };
      moved = false;
      c.el.classList.add('lifted');
    });
    c.el.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (!moved && Math.hypot(e.clientX - start.cx, e.clientY - start.cy) < 6) return;
      moved = true;
      const [bx, by] = toBoard(e.clientX, e.clientY);
      positions[c.id] = [Math.max(50, Math.min(W - 50, start.ox + bx - start.bx)), Math.max(50, Math.min(H - 50, start.oy + by - start.by))];
      placeCard(c);
      drawStrings();
    });
    const end = (e) => {
      if (!start) return;
      c.el.classList.remove('lifted');
      const wasMoved = moved;
      start = null;
      if (!wasMoved) {
        // tap: select, then tap a second card to connect
        if (selected && selected !== c.id) {
          const a = selected;
          selected = null;
          tryPair(a, c.id);
        } else selected = selected === c.id ? null : c.id;
        onSelect && onSelect(selected ? cards.find((x) => x.id === selected) : null);
        render();
        return;
      }
      // dropped onto another card? test the connection and slide back out of its way
      const [bx, by] = toBoard(e.clientX, e.clientY);
      const target = cards.find((o) => o.id !== c.id && Math.abs(positions[o.id][0] - bx) < 60 && Math.abs(positions[o.id][1] - by) < 70);
      if (target) {
        positions[c.id] = [Math.max(50, Math.min(W - 50, positions[target.id][0] + 130)), positions[target.id][1]];
        placeCard(c);
        tryPair(c.id, target.id);
      }
      drawStrings();
    };
    c.el.addEventListener('pointerup', end);
    c.el.addEventListener('pointercancel', end);
    c.el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (selected && selected !== c.id) {
          const a = selected;
          selected = null;
          tryPair(a, c.id);
        } else selected = selected === c.id ? null : c.id;
        onSelect && onSelect(selected ? cards.find((x) => x.id === selected) : null);
        render();
        cards.find((x) => x.id === c.id)?.el.focus();
      }
    });
  }

  // pan the cork
  let pan = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.cork-card') || e.target.closest('.cork-tools')) return;
    pan = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y };
    try {
      root.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  root.addEventListener('pointermove', (e) => {
    if (!pan) return;
    view.x = pan.vx + e.clientX - pan.x;
    view.y = pan.vy + e.clientY - pan.y;
    apply();
  });
  root.addEventListener('pointerup', () => (pan = null));
  root.addEventListener('pointercancel', () => (pan = null));

  // ---------------- build
  function render() {
    inner.querySelectorAll('.cork-card').forEach((e) => e.remove());
    const counts = {};
    cards.forEach((c) => {
      counts[c.kind] = (counts[c.kind] || 0) + 1;
      if (!positions[c.id]) positions[c.id] = defaultPos(c, counts[c.kind] - 1);
      const e = el('button', `cork-card k-${c.kind}${selected === c.id ? ' selected' : ''}`);
      e.type = 'button';
      e.dataset.id = c.id;
      e.setAttribute('aria-pressed', selected === c.id ? 'true' : 'false');
      e.setAttribute('aria-label', `${c.title}. ${c.sub || ''}`);
      e.appendChild(el('i', 'cork-pin'));
      if (c.kind === 'clue' || c.kind === 'micro') {
        if (c.img) {
          const img = document.createElement('img');
          img.src = c.img;
          img.alt = '';
          img.draggable = false;
          e.appendChild(img);
        } else e.appendChild(el('div', 'cork-ph', c.kind === 'micro' ? '✦' : '📷'));
      }
      if (c.kind === 'suspect') e.appendChild(el('div', 'cork-mug', c.avatar || '?'));
      e.appendChild(el('b', '', c.title));
      if (c.sub) e.appendChild(el('small', '', c.sub));
      if (c.dot) {
        const d = el('i', 'scent-dot');
        d.style.background = c.dot;
        e.querySelector('b').prepend(d);
      }
      c.el = e;
      inner.appendChild(e);
      placeCard(c);
      bindCard(c);
    });
    // theory cards
    solvedPairs.forEach((d) => {
      const t = theoryPos[d.id];
      if (!t) return;
      const e = el('div', `cork-card k-theory${d.bonus ? ' bonus' : ''}`);
      e.appendChild(el('i', 'cork-pin'));
      e.appendChild(el('b', '', d.title));
      e.appendChild(el('small', '', d.summary));
      e.style.left = `${t[0]}px`;
      e.style.top = `${t[1]}px`;
      inner.appendChild(e);
    });
    drawStrings();
  }

  return {
    W,
    H,
    fit,
    zoom,
    render,
    setCards(list) {
      cards = list;
      if (selected && !cards.some((c) => c.id === selected)) selected = null;
    },
    setSolved(pairs) {
      // pairs: [{ a, b, deduction }]
      solvedPairs = new Map(pairs.map((p) => [pairKey(p.a, p.b), p.deduction]));
      pairs.forEach((p) => {
        if (!theoryPos[p.deduction.id] && positions[p.a] && positions[p.b]) {
          theoryPos[p.deduction.id] = [(positions[p.a][0] + positions[p.b][0]) / 2, (positions[p.a][1] + positions[p.b][1]) / 2 + 20];
        }
      });
    },
    clearSelection() {
      selected = null;
    },
    toJSON() {
      return { positions, theoryPos };
    },
    load(o) {
      if (!o || typeof o !== 'object') return;
      const ok = (v) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && isFinite(n));
      for (const [k, v] of Object.entries(o.positions || {})) if (ok(v)) positions[k] = v;
      for (const [k, v] of Object.entries(o.theoryPos || {})) if (ok(v)) theoryPos[k] = v;
    },
    get selected() {
      return selected;
    }
  };
}
