// Phase 7: Blueberry handling (throttle, drift slide, skid marks, reverse lights), radio, city life.
export default async function ({ window, document, runFrames, tap, key, vis, check }) {
  const dbg = window.__psychDebug;
  for (let i = 0; i < 4; i++) tap('Enter');
  const { car, state, vehicle, radio, city } = dbg;
  state.fixedDt = 1 / 60;
  // Walk to the Blueberry and get in
  dbg.getActiveActor().position.set(car.position.x + 1.5, 0, car.position.z);
  runFrames(3);
  tap('e');
  check('got into the Blueberry', state.driving);
  car.position.set(-10, 0.04, -20.5);
  car.rotation.y = Math.PI / 2; // facing +x along Cabrillo
  const x0 = car.position.x;
  key('w');
  runFrames(40);
  check('throttle moves the car forward', car.position.x > x0 + 2 && state.carSpeed > 3, `${(car.position.x - x0).toFixed(1)} m, ${state.carSpeed.toFixed(1)} m/s`);
  check('the body pitches back under acceleration', Math.abs(car.userData.chassis.rotation.x) > 0.001);
  // Drift: handbrake + steer at speed
  key(' ');
  key('a');
  runFrames(30);
  key('a', 'keyup');
  key(' ', 'keyup');
  key('w', 'keyup');
  check('the handbrake lets the tail slide', vehicle.st.skidding || Math.abs(vehicle.slip) > 0.5, vehicle.slip.toFixed(2));
  const marks = (() => {
    const im = dbg.scene.children.find((o) => o.isInstancedMesh && o.count >= 70 && o.material.opacity === 0.45);
    if (!im) return -1;
    let n = 0;
    const a = im.instanceMatrix.array;
    for (let i = 0; i < im.count; i++) if (a[i * 16] !== 0) n++;
    return n;
  })();
  check('skid marks are laid down', marks > 0, marks);
  // Stop and reverse
  key('s');
  runFrames(60);
  check('reverse lights come on when backing up', state.carSpeed < -0.3);
  key('s', 'keyup');
  runFrames(30);
  // Radio
  tap('q');
  check('Q tunes the radio', radio.station && radio.station.freq === '88.5');
  tap('q');
  tap('q');
  tap('q');
  check('cycling past the last station turns it off', radio.station === null);
  tap('q');
  tap('e');
  check('leaving the car turns the radio off', !state.driving && radio.station === null);
  // City life: stand in front of a pedestrian and they step aside
  const p = city.people[0];
  runFrames(2);
  const ahead = p.mesh.position.clone();
  dbg.getActiveActor().position.set(ahead.x + 0.5, 0, ahead.z + 0.2);
  runFrames(20);
  check('a pedestrian steps around you', Math.abs(p.side) > 0.4, p.side.toFixed(2));
  // Patrol cruiser brakes for you
  const cop = city.cops[0];
  runFrames(2);
  const f = { x: Math.sin(cop.g.rotation.y), z: Math.cos(cop.g.rotation.y) };
  dbg.getActiveActor().position.set(cop.g.position.x + f.x * 6, 0, cop.g.position.z + f.z * 6);
  runFrames(30);
  check('the patrol cruiser brakes for you', cop.cur < 3, cop.cur.toFixed(2));
}
