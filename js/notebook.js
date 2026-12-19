// Case Notebook (R): Polaroids snapped in Vision, clue photos, the 2:10–2:25 timeline as you've
// reconstructed it, and Gus's lab notes. Pure DOM; all text goes in through textContent.

const $ = (id) => document.getElementById(id);
const MAX_PHOTOS = 24;

export function createNotebook({ data, onClose }) {
  const nb = {
    photos: [], // { id, img, caption, fact, kind }
    learnedEvents: new Set(), // indexes into data.events
    gusNotes: new Set(), // clue ids
    trails: new Set() // followed scent trail ids
  };
  let tab = 'photos';

  function addPhoto(p) {
    if (!p || !p.id) return;
    const existing = nb.photos.findIndex((x) => x.id === p.id);
    if (existing >= 0) {
      if (p.img) nb.photos[existing].img = p.img;
      return;
    }
    nb.photos.unshift({ id: p.id, img: p.img || '', caption: p.caption || '', fact: p.fact || '', kind: p.kind || 'clue' });
    if (nb.photos.length > MAX_PHOTOS) nb.photos.length = MAX_PHOTOS;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function renderPhotos(root) {
    if (!nb.photos.length) {
      root.appendChild(el('p', 'nb-empty', 'No photos yet. Inspect a clue, or press V as Shawn and tap a glinting detail to snap a Polaroid.'));
      return;
    }
    const grid = el('div', 'polaroid-grid');
    nb.photos.forEach((p, i) => {
      const card = el('figure', 'polaroid');
      card.style.setProperty('--tilt', `${((i * 37) % 7) - 3}deg`);
      if (p.img) {
        const img = document.createElement('img');
        img.src = p.img;
        img.alt = p.caption;
        img.loading = 'lazy';
        card.appendChild(img);
      } else {
        card.appendChild(el('div', 'polaroid-blank', p.kind === 'micro' ? '✦' : '📷'));
      }
      card.appendChild(el('figcaption', '', p.caption));
      if (p.fact) card.appendChild(el('p', 'polaroid-fact', p.fact));
      card.dataset.kind = p.kind;
      grid.appendChild(card);
    });
    root.appendChild(grid);
  }

  function renderTimeline(root) {
    root.appendChild(el('p', 'nb-hint', 'Scrub Shawn’s Vision timeline near a moment to lock it in here.'));
    const list = el('ol', 'nb-timeline');
    data.events.forEach((ev, i) => {
      const known = nb.learnedEvents.has(i);
      const li = el('li', known ? 'known' : 'unknown');
      const total = data.timeline.startHour * 60 + data.timeline.startMinute + ev.t;
      const h = Math.floor(total / 60);
      const m = Math.floor(total % 60);
      li.appendChild(el('b', '', `${h % 12 || 12}:${String(m).padStart(2, '0')} PM`));
      li.appendChild(el('span', '', known ? ev.label : '??? Not reconstructed yet'));
      list.appendChild(li);
    });
    root.appendChild(list);
  }

  function renderGus(root) {
    const clues = data.clues.filter((c) => nb.gusNotes.has(c.id));
    const trails = data.trails.filter((t) => nb.trails.has(t.id));
    if (!clues.length && !trails.length) {
      root.appendChild(el('p', 'nb-empty', 'Switch to Gus (TAB) before inspecting clues, and use his Super Sniffer (V) to follow scent trails. His notes land here.'));
      return;
    }
    const list = el('div', 'nb-notes');
    clues.forEach((c) => {
      const card = el('div', 'nb-note');
      card.appendChild(el('b', '', c.name));
      card.appendChild(el('p', '', c.gusInsight));
      list.appendChild(card);
    });
    trails.forEach((t) => {
      const s = data.scents[t.scent];
      const card = el('div', 'nb-note scent');
      const dot = el('i', 'scent-dot');
      dot.style.background = s.color;
      const head = el('b', '', `Followed: ${s.label}`);
      head.prepend(dot);
      card.appendChild(head);
      card.appendChild(el('p', '', `The trail led to ${t.endLabel}.`));
      list.appendChild(card);
    });
    root.appendChild(list);
  }

  function render() {
    const body = $('nbBody');
    if (!body) return;
    body.innerHTML = '';
    document.querySelectorAll('#nbTabs [data-tab]').forEach((b) => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('nbCountPhotos').textContent = String(nb.photos.length);
    $('nbCountTimeline').textContent = `${nb.learnedEvents.size}/${data.events.length}`;
    $('nbCountGus').textContent = String(nb.gusNotes.size + nb.trails.size);
    if (tab === 'photos') renderPhotos(body);
    else if (tab === 'timeline') renderTimeline(body);
    else renderGus(body);
  }

  document.querySelectorAll('#nbTabs [data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      tab = b.dataset.tab;
      render();
    })
  );
  const close = $('closeNotebook');
  if (close) close.onclick = onClose;

  return {
    nb,
    addPhoto,
    render,
    setTab(t) {
      tab = t;
    },
    learnEvent(i) {
      if (nb.learnedEvents.has(i)) return false;
      nb.learnedEvents.add(i);
      return true;
    },
    toJSON() {
      return {
        photos: nb.photos.slice(0, MAX_PHOTOS),
        learnedEvents: [...nb.learnedEvents],
        gusNotes: [...nb.gusNotes],
        trails: [...nb.trails]
      };
    },
    load(o) {
      if (!o || typeof o !== 'object') return;
      nb.photos = Array.isArray(o.photos)
        ? o.photos.filter((p) => p && typeof p.id === 'string').map((p) => ({ id: p.id, img: typeof p.img === 'string' && p.img.startsWith('data:image/') ? p.img : '', caption: String(p.caption || ''), fact: String(p.fact || ''), kind: p.kind === 'micro' ? 'micro' : 'clue' }))
        : [];
      nb.learnedEvents = new Set((o.learnedEvents || []).filter((i) => Number.isInteger(i) && i >= 0 && i < data.events.length));
      nb.gusNotes = new Set((o.gusNotes || []).filter((id) => data.clues.some((c) => c.id === id)));
      nb.trails = new Set((o.trails || []).filter((id) => data.trails.some((t) => t.id === id)));
    }
  };
}
