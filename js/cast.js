// Single source of truth for character names, roles and portrait letters.
// UI labels and NPC definitions read from here. Episode dialogue moves to {token} templates in the episodes phase,
// so a full rename (for example an original detective duo) becomes a one-file change.

export const CAST = {
  shawn: { name: 'SHAWN SPENCER', short: 'SHAWN', role: 'Lead “Psychic” Detective', avatar: 'S', trait: 'Hyper-observant · questionable methods' },
  gus: { name: 'BURTON “GUS” GUSTER', short: 'GUS', role: 'Pharmaceutical Rep & Partner', avatar: 'G', trait: 'Super Sniffer · research brain · snack radar' },
  vick: { name: 'CHIEF KAREN VICK', short: 'CHIEF VICK', role: 'Chief of Police · S.B.P.D.', avatar: 'V' },
  lassie: { name: 'DET. CARLTON LASSITER', short: 'LASSITER', role: 'Head Detective · S.B.P.D.', avatar: 'L' },
  juliet: { name: "DET. JULIET O'HARA", short: 'JULIET', role: 'Junior Detective · S.B.P.D.', avatar: 'J' },
  marina: { name: 'MARINA VANCE', short: 'MARINA', role: 'Gallery Assistant · Witness', avatar: 'M' },
  sal: { name: 'CAPTAIN SAL', short: 'SAL', role: 'Stearns Wharf Fisherman', avatar: 'C' },
  victor: { name: 'VICTOR STERLING', short: 'VICTOR', role: 'Hedge Fund Magnate · Suspect', avatar: 'S' }
};

export const GAME = {
  title: 'PSYCH',
  subtitle: 'SANTA BARBARA',
  agency: 'PSYCH',
  police: 'S.B.P.D.',
  car: 'the Blueberry'
};

// Replaces {shawn}, {gus.short}, {game.car} style tokens. Unknown tokens are left as written.
export function castText(str) {
  return String(str).replace(/\{(\w+)(?:\.(\w+))?\}/g, (m, id, field) => {
    if (id === 'game') return GAME[field || 'title'] ?? m;
    const c = CAST[id];
    if (!c) return m;
    return c[field || 'short'] ?? m;
  });
}
