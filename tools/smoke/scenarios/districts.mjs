// Phase 5: districts (marina docks, lighthouse hill) and interiors through door fades.
export default async function ({ window, document, runFrames, tap, vis, check }) {
  const dbg = window.__psychDebug;
  for (let i = 0; i < 4; i++) tap('Enter');
  const { world, state, interiors } = dbg;
  const hero = () => dbg.getActiveActor();

  // Districts
  check('marina dock is walkable over the water', !world.isBlocked(-80, -43, 0.55) && world.heightAt(-80, -43) > 0.2);
  check('open water beside the dock is not', world.isBlocked(-76, -50, 0.55));
  check('lighthouse hill rises', world.heightAt(84, 2) > 4 && world.heightAt(60, 2) === 0, world.heightAt(84, 2).toFixed(2));
  check('world reaches the hill and marina', !world.isBlocked(80, 6, 0.55) && !world.isBlocked(-90, -36, 0.55));
  hero().position.set(80, 0, 6);
  runFrames(4);
  check('hero stands on the hill slope', hero().position.y > 1, hero().position.y.toFixed(2));
  check('district tag names the overlook', document.getElementById('districtTag').textContent === 'LIGHTHOUSE OVERLOOK');

  // Psych office through the door
  hero().position.set(-34, 0, 9.4);
  runFrames(3);
  check('door prompt shows outside the Psych office', state.nearby && state.nearby.type === 'door', state.nearby && state.nearby.label);
  tap('e');
  check('door fade starts', document.getElementById('doorFade').classList.contains('on'));
  runFrames(40);
  check('inside the Psych office', state.inside === 'psych' && !state.door);
  check('both partners moved into the room', hero().parent === interiors.rooms.psych.scene && dbg.state && interiors.rooms.psych.scene.children.includes(dbg.getActiveActor()));
  check('walls stop the hero', interiors.rooms.psych.isBlocked(5.9, 0, 0.55) && !interiors.rooms.psych.isBlocked(0, 0, 0.55));
  hero().position.set(3.2, 0, -3.0);
  runFrames(3);
  tap('e');
  check('case board wall opens the corkboard', vis('boardOverlay'));
  tap('Escape');
  hero().position.set(-4.6, 0, 0);
  runFrames(3);
  check('pineapple shelf prompt counts finds', state.nearby && /Pineapple shelf · \d+ of 15/.test(state.nearby.label));
  tap('v');
  check('Vision stays off indoors', !state.visionActive);
  hero().position.set(0, 0, 3.9);
  runFrames(3);
  check('exit prompt at the door', state.nearby && state.nearby.type === 'exit');
  tap('e');
  runFrames(40);
  check('back outside on State Street', state.inside === null && Math.abs(hero().position.x + 34) < 1.5 && hero().position.z > 8);

  // S.B.P.D.: officers inside, interrogation room borrows a suspect
  hero().position.set(42, 0, 8.0);
  runFrames(3);
  tap('e');
  runFrames(40);
  check('inside the S.B.P.D.', state.inside === 'sbpd');
  const vick = dbg.NPCS.find((n) => n.id === 'vick');
  check('Chief Vick works inside the bullpen', vick.mesh.parent === interiors.rooms.sbpd.scene);
  hero().position.set(-4.6, 0, -3.0);
  runFrames(3);
  check('interrogation room prompt', state.nearby && state.nearby.ref && state.nearby.ref.kind === 'interrogate');
  tap('e');
  check('chooser lists the suspects', vis('choiceOverlay') && document.querySelectorAll('#choiceList button').length === 3);
  const victor = dbg.NPCS.find((n) => n.id === 'victor');
  const outside = victor.mesh.position.clone();
  [...document.querySelectorAll('#choiceList button')].find((b) => /VICTOR/.test(b.textContent)).click();
  check('Victor is brought into the room', dbg.interrogation.isOpen && victor.mesh.parent === interiors.rooms.sbpd.scene);
  runFrames(20);
  tap('Escape');
  check('Victor goes back to the cafe after', !dbg.interrogation.isOpen && victor.mesh.parent === dbg.scene && victor.mesh.position.distanceTo(outside) < 0.01);
  hero().position.set(0, 0, 5.8);
  runFrames(3);
  tap('e');
  runFrames(40);
  check('left the station', state.inside === null);

  // Reveal moves the pair into the bullpen; finishing it puts Victor back
  ['method', 'identity', 'motive'].forEach((d) => state.solvedDeductions.add(d));
  dbg.renderBoard();
  tap('b');
  document.getElementById('btnStartReveal').click();
  check('reveal plays inside the S.B.P.D.', state.inside === 'sbpd' && victor.mesh.parent === interiors.rooms.sbpd.scene);
  runFrames(5);
}
