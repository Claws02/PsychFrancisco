// Phase 6: a non-default episode loads its own case file; cabinet, pineapple shelf, challenges, banter.
import { validateEpisode } from './episode-data.mjs';
export default async function ({ window, document, runFrames, tap, vis, check }) {
  const dbg = window.__psychDebug;
  const want = new URLSearchParams(window.location.search).get('ep');
  validateEpisode(dbg.EP, dbg.CAST, check);
  check('the requested episode loaded', dbg.EPISODE_ID === want && dbg.META.id === want, dbg.EPISODE_ID);
  check('cabinet shows three case files', document.querySelectorAll('#caseCabinet .case-drawer').length === 3);
  check('current drawer is marked', document.querySelector(`#caseCabinet .case-drawer[data-ep="${want}"]`).classList.contains('current'));
  // Start pressed by the harness: intro lines are this episode's
  check('intro dialogue is this episode’s', vis('dialogue') && document.getElementById('dialogueText').textContent.length > 20);
  const introText = document.getElementById('dialogueText').textContent;
  for (let i = 0; i < 4; i++) tap('Enter');
  check('hero starts at the episode start', Math.hypot(dbg.getActiveActor().position.x - dbg.META.start.x, dbg.getActiveActor().position.z - dbg.META.start.z) < 3);
  check('six clues and five pineapples in the world', dbg.world.animated.clueProps.size === 6 && dbg.world.animated.pineappleProps.size === 5);
  const suspects = dbg.NPCS.filter((n) => dbg.META.suspects.includes(n.id));
  check('this episode’s three suspects are placed', suspects.length === 3 && suspects.every((n) => n.mesh.parent === dbg.scene));
  check('board and notebook titles match', document.getElementById('boardTitle').textContent === dbg.META.title && document.getElementById('nbTitle').textContent === dbg.META.title);

  // Interrogate the culprit outdoors
  const culprit = dbg.NPCS.find((n) => n.id === dbg.META.culprit);
  dbg.getActiveActor().position.set(culprit.x + 1.2, 0, culprit.z + 1.2);
  runFrames(3);
  tap('e');
  check('culprit interrogation opens', dbg.interrogation.isOpen);
  tap('Escape');

  // Pineapple on the shelf survives across episodes: a pre-seeded ep1 pineapple is still in the set
  check('shelf keeps other episodes’ pineapples', dbg.state.foundPineapples.has('p1'));

  // Smoothie delivery from the cafe counter
  dbg.moveInside('cafe');
  dbg.getActiveActor().position.set(-1.0, 0, -0.9);
  runFrames(3);
  tap('e');
  check('counter offers a delivery', vis('choiceOverlay') && /delivery/i.test(document.getElementById('choiceList').textContent));
  [...document.querySelectorAll('#choiceList button')].find((b) => /delivery/i.test(b.textContent)).click();
  check('delivery timer shows', dbg.challenges.active && dbg.challenges.active.kind === 'delivery' && vis('challengeHud'));
  const dest = dbg.challenges.active.dest;
  dbg.moveOutside();
  dbg.getActiveActor().position.set(dest.at[0], 0, dest.at[1]);
  runFrames(4);
  check('arriving delivers the smoothie', !dbg.challenges.active && vis('dialogue'));
  for (let i = 0; i < 3; i++) tap('Enter');

  // Time trial: drive through the Cabrillo start ring, hit each checkpoint
  dbg.state.driving = true;
  const car = dbg.getActiveActor();
  car.position.set(8, 0, -17.5);
  runFrames(3);
  check('driving through the gold ring starts a time trial', dbg.challenges.active && dbg.challenges.active.kind === 'run');
  const pts = dbg.challenges.active.run.points;
  for (const [x, z] of pts) {
    car.position.set(x, 0, z);
    runFrames(3);
  }
  check('finishing records a best time', !dbg.challenges.active && dbg.challenges.table()[0].times.length === 1);
  for (let i = 0; i < 3; i++) tap('Enter');
  check('intro was not the Episode 01 text', !/emerald/i.test(introText));
}
