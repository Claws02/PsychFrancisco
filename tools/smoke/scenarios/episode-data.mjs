// Data integrity for every episode file: ids referenced by deductions, bonus theories, interrogations,
// trails and echoes exist; each reveal step has exactly one right answer. Runs against the loaded episode.
export function validateEpisode(EP, CAST, check) {
  const clueIds = new Set(EP.CLUES.map((c) => c.id));
  const microIds = new Set(EP.MICRO_CLUES.map((m) => m.id));
  const trailIds = new Set(EP.SCENT_TRAILS.map((t) => t.id));
  const card = (c) => {
    const [kind, id] = c.split(':');
    if (kind === 'clue') return clueIds.has(id);
    if (kind === 'micro') return microIds.has(id);
    if (kind === 'trail') return trailIds.has(id);
    if (kind === 'event') return +id >= 0 && +id < EP.TIMELINE_EVENTS.length;
    if (kind === 'suspect') return EP.META.suspects.includes(id);
    return false;
  };
  const tag = EP.META.id;
  check(`${tag}: 6 clues, 3 deductions, 5 pineapples, 6 micro-clues`, EP.CLUES.length === 6 && EP.DEDUCTIONS.length === 3 && EP.PINEAPPLES.length === 5 && EP.MICRO_CLUES.length === 6);
  check(`${tag}: deductions use real clues`, EP.DEDUCTIONS.every((d) => d.pair.every((id) => clueIds.has(id))));
  check(`${tag}: bonus theories use real cards`, EP.BONUS_DEDUCTIONS.every((d) => d.pair.every(card)), EP.BONUS_DEDUCTIONS.map((d) => d.pair.join('+')).join(' '));
  const st = Object.values(EP.INTERROGATIONS).flatMap((x) => x.statements);
  check(`${tag}: every lie can be caught with a real card`, st.filter((s) => s.lie).every((s) => s.caughtBy.length && s.caughtBy.every(card) && s.truth));
  check(`${tag}: statement ids are unique`, new Set(st.map((s) => s.id)).size === st.length);
  check(`${tag}: suspects have cast entries and interrogations`, EP.META.suspects.every((id) => CAST[id] && EP.INTERROGATIONS[id] && EP.NPCS.some((n) => n.id === id)));
  check(`${tag}: culprit is a suspect`, EP.META.suspects.includes(EP.META.culprit));
  check(`${tag}: trails lead to real clues with known scents`, EP.SCENT_TRAILS.every((t) => clueIds.has(t.leadsTo) && EP.SCENTS[t.scent]));
  check(`${tag}: echoes are cast members`, EP.ECHOES.every((e) => CAST[e.castId]));
  check(`${tag}: each reveal step has one right answer`, EP.REVEAL_STEPS.length === 3 && EP.REVEAL_STEPS.every((r) => r.choices.filter((c) => c.correct).length === 1));
  check(`${tag}: timeline events are in order inside the window`, EP.TIMELINE_EVENTS.every((e, i, a) => e.t >= 0 && e.t <= EP.TIMELINE.minutes && (!i || e.t > a[i - 1].t)));
}
