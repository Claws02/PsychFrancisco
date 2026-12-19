// Episode registry for the filing cabinet. Each episode module (ep1.js, ep2.js, ep3.js) exports the same
// data contract: META, NPCS, CLUES, DEDUCTIONS, PINEAPPLES, SUSPECTS, REVEAL_STEPS, TIMELINE, TIMELINE_EVENTS,
// ECHOES, ECHO_BOAT, MICRO_CLUES, SCENTS, SCENT_TRAILS, BONUS_DEDUCTIONS, INTERROGATIONS, REVEAL_STAGE.
export const EPISODES = [
  { id: 'ep1', number: '01', title: 'The Wharf of Wall Street', logline: 'A $250,000 emerald necklace vanished from Stearns Wharf in broad daylight.', clues: 6 },
  { id: 'ep2', number: '02', title: 'Murder at the Santa Barbara Surf Classic', logline: 'The head judge collapses at the West Beach tower mid-heat.', clues: 6 },
  { id: 'ep3', number: '03', title: 'The Ghost of Stearns Lighthouse', logline: 'A green ghost walks the overlook, and the antique lens is a fake.', clues: 6 }
];

const KEY = 'psych_sb_episode';
const valid = (id) => EPISODES.some((e) => e.id === id);

// ?ep=ep2 in the address wins (handy for testing), then the last case opened, then Episode 01.
export function selectedEpisodeId() {
  const q = new URLSearchParams(location.search).get('ep');
  if (valid(q)) return q;
  try {
    const s = localStorage.getItem(KEY);
    if (valid(s)) return s;
  } catch (_) {}
  return 'ep1';
}

export function rememberEpisode(id) {
  if (!valid(id)) return;
  try {
    localStorage.setItem(KEY, id);
  } catch (_) {}
}
