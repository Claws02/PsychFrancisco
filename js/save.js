// Versioned, guarded save store.
// v3 layout: one record per episode plus a global section (pineapples, preferences that belong to a run).
// Older v2 saves (single-episode, key psych_sb_save_v2) are migrated into episode "ep1" on first load.

const KEY = 'psych_sb_save_v3';
const LEGACY_V2 = 'psych_sb_save_v2';
export const SAVE_VERSION = 3;

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch (_) {
    return null;
  }
}

function blank() {
  return { version: SAVE_VERSION, currentEpisode: 'ep1', episodes: {}, global: { pineapples: [], timeModeIdx: 0, activeChar: 'shawn' } };
}

function asArray(v) {
  return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
}

function migrateV2(old) {
  const s = blank();
  s.episodes.ep1 = {
    foundClues: asArray(old.foundClues),
    solvedDeductions: asArray(old.solvedDeductions),
    caseSolved: !!old.caseSolved
  };
  s.global.pineapples = asArray(old.foundPineapples);
  if (old.activeChar === 'gus') s.global.activeChar = 'gus';
  if (typeof old.timeModeIdx === 'number') s.global.timeModeIdx = old.timeModeIdx | 0;
  return s;
}

function sanitize(s) {
  if (!s || typeof s !== 'object' || s.version !== SAVE_VERSION) return null;
  const out = blank();
  out.currentEpisode = typeof s.currentEpisode === 'string' ? s.currentEpisode : 'ep1';
  if (s.episodes && typeof s.episodes === 'object') {
    for (const [id, ep] of Object.entries(s.episodes)) {
      if (!ep || typeof ep !== 'object') continue;
      out.episodes[id] = {
        ...ep,
        foundClues: asArray(ep.foundClues),
        solvedDeductions: asArray(ep.solvedDeductions),
        caseSolved: !!ep.caseSolved
      };
    }
  }
  const g = s.global || {};
  out.global.pineapples = asArray(g.pineapples);
  out.global.timeModeIdx = typeof g.timeModeIdx === 'number' ? g.timeModeIdx | 0 : 0;
  out.global.activeChar = g.activeChar === 'gus' ? 'gus' : 'shawn';
  for (const [k, v] of Object.entries(g)) if (!(k in out.global)) out.global[k] = v;
  return out;
}

export function loadSave() {
  const cur = sanitize(read(KEY));
  if (cur) return cur;
  const old = read(LEGACY_V2);
  if (old && typeof old === 'object') {
    const migrated = migrateV2(old);
    writeSave(migrated);
    return migrated;
  }
  return null;
}

export function hasSave() {
  const s = loadSave();
  return !!(s && Object.keys(s.episodes).length);
}

export function writeSave(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch (_) {
    return false;
  }
}

export function clearEpisode(epId) {
  const s = loadSave() || blank();
  delete s.episodes[epId];
  writeSave(s);
}

export function clearAll() {
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_V2);
  } catch (_) {}
}

export function emptySave() {
  return blank();
}
