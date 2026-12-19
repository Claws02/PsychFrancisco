// Episode 03: "The Ghost of Stearns Lighthouse"
// Original story and characters. A green "ghost" haunts the lighthouse overlook every night, the tours stop,
// and the museum's 1880s brass Fresnel lens turns out to be a replica. Same data contract as ep1.js.
export { REVEAL_STAGE } from './ep1.js';
import { hillHeight as hillY } from '../districts.js';

export const META = {
  id: 'ep3',
  number: '03',
  title: 'The Ghost of Stearns Lighthouse',
  logline: 'A glowing green ghost walks the lighthouse overlook every night. Now the museum’s antique brass lens is a fake.',
  startHour: 22.5,
  start: { x: 70, z: 12 },
  culprit: 'quill',
  suspects: ['quill', 'delia', 'hank'],
  intro: [
    { who: 'gus', text: '{shawn}, the lighthouse museum says its 1880s brass lens was swapped for a replica, and the night groundskeeper swears a ghost did it. A glowing green ghost.' },
    { who: 'shawn', text: '{gus}, I have been training my whole life for a ghost case. Mostly by watching ghost shows. Lighthouse hill, now. You can hold my hand.' }
  ],
  vickBrief: 'The lighthouse museum’s antique brass lens was replaced with a replica, and half of Santa Barbara thinks a ghost is involved.',
  vickSolved: 'The lens is back and the ghost is in holding. Thank you, gentlemen. Please stop telling the press it was “spooky.”',
  lines: {
    lassie: {
      before: 'There is no ghost, Spencer. There is a person with a flashlight and a grudge. Probably the tour lady.',
      after: 'I always said the curator was too calm about a ghost. I said it internally.'
    },
    juliet: {
      before: 'The ghost only shows up after nine, always at the overlook railing, and always green. Hank Okafor quit twice this week.',
      after: 'The real lens was crated at the marina for a private buyer. We got it back before the boat left.'
    }
  },
  culpritSolvedLine: 'The museum’s budget is a ghost story too, you know. Nobody wanted to hear that one.',
  victory: 'Mortimer Quill is in S.B.P.D. custody, the brass lens is back in the lighthouse, and the overlook is open again.'
};

export const NPCS = [
  { id: 'quill', x: 80.5, z: -1.5, rotY: -0.8, look: { shirt: '#e8e2d2', jacket: '#4a3b5c', tie: '#8a2c2c', pants: '#2b2633', skin: '#e5c2a4', hair: '#bdbdbd' } },
  { id: 'delia', x: 76, z: 11, rotY: 2.6, look: { shirt: '#2b2b2b', jacket: '#6b2f6b', pants: '#1f1f2a', skin: '#c48f6b', hair: '#1a1a1a' } },
  { id: 'hank', x: 92.5, z: 9.5, rotY: -2.2, look: { shirt: '#5c7a3a', pants: '#3b3226', skin: '#6b4430', hair: '#2a2a2a', hat: '#8a6a3a' } }
];

export const CLUES = [
  {
    id: 'lantern',
    name: 'Green-Gel Lantern',
    location: 'LIGHTHOUSE HILL · WEST SHRUBS',
    x: 81.2,
    z: 9.2,
    scent: false,
    propType: 'lantern',
    headline: 'The ghost runs on four D batteries.',
    desc: 'A battery lantern stuffed in the shrubs, its lens covered in green theatre gel.',
    fact: 'The “ghost light” is a battery lantern with green theatre gel, hidden in the shrubs below the overlook.',
    shawnLine: 'Gus, I found the ghost. It’s a lantern. Wearing a green sweater.',
    gusLine: 'That’s a theatre gel, Shawn. Primary green number 139. Someone knows stage lighting.',
    gusInsight: 'Gus’s Research: The museum ran a “lighthouse by lantern” stage show last summer. Gels were museum stock.'
  },
  {
    id: 'line',
    name: 'Fishing Line on the Railing',
    location: 'LIGHTHOUSE OVERLOOK · RAILING',
    x: 85.5,
    z: -6.4,
    scent: false,
    propType: 'thread',
    headline: 'Something was pulled along the rail.',
    desc: 'Clear fishing line knotted to the overlook railing, running off toward the shrubs.',
    fact: 'Clear fishing line tied to the railing pulled a white sheet along the overlook, lit by the green lantern from below.',
    shawnLine: 'Ghosts don’t need fishing line, Gus. Unless they’re fishing for… gullible groundskeepers.',
    gusLine: 'Twenty-pound monofilament. You could drag a bedsheet across this whole railing and it would float.',
    gusInsight: 'Gus’s Research: Same brand as the spool in the museum gift shop.'
  },
  {
    id: 'oxfords',
    name: 'Polished Oxford Prints',
    location: 'LIGHTHOUSE HILL · STONE STEPS',
    x: 77.4,
    z: 5.0,
    scent: true,
    propType: 'footprint',
    headline: 'Dress shoes, at night, up a hill.',
    desc: 'Muddy prints of narrow polished oxfords climbing the stone steps.',
    fact: 'Narrow polished oxford prints climb the steps after dark, with cedar shoe polish in the mud.',
    shawnLine: 'Nobody hikes in oxfords, Gus. Except people who want to look nice while doing crimes.',
    gusLine: '*Sniffs* Cedar shoe polish. Old-fashioned, expensive. The kind you buy in a little tin with a sailing ship on it.',
    gusInsight: 'Gus’s Super Sniffer: Cedar polish and old paper. Somebody who spends a lot of time with archives.'
  },
  {
    id: 'masterkey',
    name: 'Museum Master Key',
    location: 'MARINA · MAIN DOCK',
    x: -70.0,
    z: -43.0,
    scent: true,
    propType: 'keycard',
    headline: 'Tagged “LENS ROOM · CURATOR”.',
    desc: 'A brass key on a museum tag, dropped between the dock planks near the slips.',
    fact: 'The curator’s lens-room master key was dropped on the marina dock, where a private buyer’s boat was loading a crate.',
    shawnLine: 'A key to the lens room, at the marina, at night. The ghost took a boat ride.',
    gusLine: '*Sniffs* Brass polish and cedar. Same cedar as the oxford prints on the steps.',
    gusInsight: 'Gus’s Super Sniffer: Cedar polish again. The key’s owner and the shoe owner are the same person.'
  },
  {
    id: 'appraisal',
    name: 'Replica Invoice',
    location: 'ART & FRAMES · STATE ST',
    x: -26.0,
    z: 20.0,
    scent: false,
    propType: 'paper',
    headline: 'One brass lens, exact copy, rush order.',
    desc: 'An invoice in the frame shop’s recycling: a full-size brass replica of a Fresnel lens, paid in cash.',
    fact: 'Someone ordered an exact replica of the museum’s lens three weeks ago, paid in cash, picked up by “M.Q.”',
    shawnLine: 'Gus, someone bought a fake lighthouse lens. Rush order. Cash. Initials M.Q.',
    gusLine: 'You don’t need a rush replica unless you’re swapping it before anyone notices the real one is gone.',
    gusInsight: 'Gus’s Financial Brain: The real lens is appraised at $1.8 million at auction.'
  },
  {
    id: 'ledger',
    name: 'Tour Booking Ledger',
    location: 'LIGHTHOUSE OVERLOOK · BENCH',
    x: 90.4,
    z: -5.2,
    scent: false,
    propType: 'clipboard',
    headline: 'Every night slot: “private, M.Q.”',
    desc: 'The overlook’s tour ledger left on a bench. All evening slots this month are booked “private”.',
    fact: 'The curator booked every evening slot on the overlook as “private”, keeping visitors and tour groups away after nine.',
    shawnLine: 'All the night slots, booked private, by M.Q. Gus, the ghost made a reservation.',
    gusLine: 'So the ghost tours were never cancelled because of the ghost. The ghost cancelled them first.',
    gusInsight: 'Gus’s Timeline Check: The bookings started the same week the replica was ordered.'
  }
];

export const DEDUCTIONS = [
  { id: 'method', title: 'A GHOST ON A STRING', pair: ['lantern', 'line'], summary: 'A green-gel lantern in the shrubs and fishing line on the railing: a sheet pulled along the overlook, lit green from below.' },
  { id: 'identity', title: 'CEDAR AND BRASS', pair: ['oxfords', 'masterkey'], summary: 'The oxford prints on the steps and the lens-room key at the marina carry the same cedar polish. One person with the curator’s key.' },
  { id: 'motive', title: 'A $1.8 MILLION SWAP', pair: ['appraisal', 'ledger'], summary: 'M.Q. ordered a replica lens and booked every night slot private, so the ghost kept everyone away while the real lens went to a buyer.' }
];

export const PINEAPPLES = [
  { id: 'e3p1', name: 'Lighthouse Door Pineapple', x: 91.6, z: 4.4, hint: 'Right at the lighthouse base.' },
  { id: 'e3p2', name: 'Telescope Pineapple', x: 89.6, z: -5.6, hint: 'Beside the overlook telescope.' },
  { id: 'e3p3', name: 'Art & Frames Pineapple', x: -31.0, z: 20.2, hint: 'Outside the State Street frame shop.' },
  { id: 'e3p4', name: 'Breakwater Pineapple', x: -64.5, z: -38.6, hint: 'Where the marina gangway meets the sand.' },
  { id: 'e3p5', name: 'S.B.P.D. Flagpole Pineapple', x: 35.0, z: 9.0, hint: 'At the foot of the S.B.P.D. flagpole.' }
];

export const SUSPECTS = [
  { name: 'Mortimer Quill', role: 'Curator · Lighthouse Museum', status: 'Reported the fake lens himself. Very calm about the ghost.' },
  { name: 'Delia Fenn', role: 'Owner · Spectral Strolls Ghost Tours', status: 'Her bookings tripled since the ghost appeared.' },
  { name: 'Hank Okafor', role: 'Night Groundskeeper', status: 'Saw the ghost three nights running. Quit twice.' }
];

export const REVEAL_STEPS = [
  {
    speaker: 'CHIEF KAREN VICK',
    prompt: 'Mr. Spencer, Detective Lassiter wants to charge Delia Fenn for staging a haunting. Before he does: HOW did the ghost actually walk the overlook?',
    choices: [
      { text: '“The ghost is reaching out to me… through a green lantern in the shrubs and a bedsheet on fishing line along the railing!”', correct: true, feedback: 'Shawn drapes his jacket over his head and glides. “Lantern, gel, line. A puppet show, Chief.” Hank exhales for the first time all week.' },
      { text: '“It’s a real ghost. A lighthouse keeper from 1883 named… Chet.”', correct: false, feedback: 'Gus: “Shawn, Chet did not exist. The lantern and the fishing line did.”' },
      { text: '“Projector on the S.B.P.D. roof.”', correct: false, feedback: 'Lassiter: “Our roof has pigeons, Spencer, not projectors.”' }
    ]
  },
  {
    speaker: 'DET. CARLTON LASSITER',
    prompt: 'Fine, a puppet. A ghost-tour owner would know all about puppets. WHO was pulling the string?',
    choices: [
      { text: '“Delia Fenn. Ghost tours. It’s right there in the name.”', correct: false, feedback: 'Juliet: “Her tour bus was in Montecito all week, Shawn.” Gus: “Cedar polish, Shawn. Shoes. Key.”' },
      { text: '“The spirits smell… cedar shoe polish. On the oxford prints on the steps, and on the lens-room key at the marina. MORTIMER QUILL!”', correct: true, feedback: 'Gus: “Narrow oxfords, cedar polish, the curator’s own key.” Quill straightens his tie very slowly.' },
      { text: '“Hank did it to get a raise.”', correct: false, feedback: 'Vick: “Mr. Okafor quit twice, Mr. Spencer. That’s the opposite of a raise.”' }
    ]
  },
  {
    speaker: 'MORTIMER QUILL',
    prompt: 'I reported the fake lens myself! Why would the curator steal from his own museum?',
    choices: [
      { text: '“Because the lighthouse told you to.”', correct: false, feedback: 'Gus: “Shawn. The replica invoice. The ledger.”' },
      { text: '“Because you ordered a rush replica three weeks ago, booked every night slot private, and sold the real $1.8 million lens while your ghost kept everyone away!”', correct: true, feedback: 'Juliet cuffs Mortimer Quill. “The crate was still on the dock, Mr. Quill.” Vick: “Nicely done, Psych.”' },
      { text: '“Because brass is very in right now.”', correct: false, feedback: 'Shawn: “It is, though. Okay, Gus, the invoice.”' }
    ]
  }
];

export const TIMELINE = { startLabel: '9:00 PM', endLabel: '9:15 PM', minutes: 15, startHour: 21, startMinute: 0 };

export const TIMELINE_EVENTS = [
  { t: 0, label: 'Overlook closes: “private booking”' },
  { t: 2, label: 'Quill climbs the stone steps' },
  { t: 4, label: 'Green lantern switched on in the shrubs' },
  { t: 6, label: 'The “ghost” glides along the railing' },
  { t: 8, label: 'Hank sees the ghost and runs' },
  { t: 10, label: 'Quill carries a crate down the hill' },
  { t: 13, label: 'Key dropped on the marina dock' },
  { t: 14.5, label: 'Buyer’s boat starts its engine' }
];

export const ECHOES = [
  {
    id: 'echo_quill',
    castId: 'quill',
    look: { shirt: '#e8e2d2', jacket: '#4a3b5c', tie: '#8a2c2c', pants: '#2b2633', skin: '#e5c2a4', hair: '#bdbdbd' },
    keys: [
      [0, 74.5, 7.0, 'idle'],
      [2, 76.0, 6.0, 'walk'],
      [3.6, 81.0, 8.8, 'walk'],
      [4.2, 81.0, 8.8, 'lower'],
      [5.0, 85.0, -5.6, 'walk'],
      [6.0, 85.0, -5.6, 'point'],
      [7.6, 85.0, -5.6, 'point'],
      [9.0, 88.0, 0.0, 'walk'],
      [10.0, 80.0, 6.0, 'walk'],
      [12.6, -66.0, -40.0, 'walk'],
      [13.0, -70.0, -43.0, 'lower'],
      [15, -76.0, -43.0, 'walk']
    ]
  },
  {
    id: 'echo_hank',
    castId: 'hank',
    look: { shirt: '#5c7a3a', pants: '#3b3226', skin: '#6b4430', hair: '#2a2a2a', hat: '#8a6a3a' },
    keys: [
      [0, 92.5, 9.5, 'idle'],
      [7.6, 92.5, 9.5, 'idle'],
      [8.0, 92.5, 9.5, 'point'],
      [9.5, 96.0, 16.0, 'walk'],
      [15, 96.0, 16.0, 'idle']
    ]
  }
];

// The buyer's boat leaving the marina, as a hologram: [t, x, z]
export const ECHO_BOAT = [
  [0, -76, -48.6],
  [13.5, -76, -48.6],
  [14.2, -76, -56],
  [15, -60, -66]
];

export const MICRO_CLUES = [
  { id: 'mc_gel', x: 81.8, y: hillY(81.8, 9.6) + 0.1, z: 9.6, name: 'Gel offcut', fact: 'A trimmed square of green theatre gel stamped “Museum stock: do not remove”.', timeHint: 4 },
  { id: 'mc_knot', x: 84.6, y: hillY(84.6, -6.6) + 1.0, z: -6.6, name: 'Sailor’s knot', fact: 'The fishing line is tied with a perfect cleat hitch, like the ones in the museum’s knot display.', timeHint: 6 },
  { id: 'mc_sheet', x: 87.4, y: hillY(87.4, -7.8) + 0.1, z: -7.8, name: 'Torn white sheet', fact: 'A strip of white sheet caught under the railing post, laundered with a museum gift-shop label.', timeHint: 6 },
  { id: 'mc_crate', x: 82.2, y: hillY(82.2, 3.6) + 0.1, z: 3.6, name: 'Crate drag marks', fact: 'Two parallel drag marks down the slope, the width of a lens crate.', timeHint: 10 },
  { id: 'mc_badge', x: 92.2, y: hillY(92.2, 9.0) + 0.6, z: 9.0, name: 'Hank’s dropped flashlight', fact: 'Hank’s flashlight lies where he ran at 9:08. It points at the railing, not at the shrubs.', timeHint: 8 },
  { id: 'mc_rope', x: -72.6, y: 0.4, z: -43.2, name: 'Fresh crate rope', fact: 'New rope fibres on the dock cleat by Slip C, from a heavy crate lowered onto a boat.', timeHint: 13 }
];

export const SCENTS = {
  cedar: { label: 'Cedar shoe polish', color: '#c98a4b' },
  gel: { label: 'Hot theatre gel', color: '#7cff8a' },
  dust: { label: 'Old museum dust', color: '#d9d2ff' },
  diesel: { label: 'Boat diesel', color: '#a78bff' }
};

export const SCENT_TRAILS = [
  { id: 'trail_cedar', scent: 'cedar', leadsTo: 'oxfords', endLabel: 'the stone steps', points: [[71, 12], [73.6, 8.6], [75.4, 6.6], [77.4, 5.0]] },
  { id: 'trail_gel', scent: 'gel', leadsTo: 'lantern', endLabel: 'the west shrubs', points: [[85.0, -5.0], [84.0, 0.0], [82.6, 5.0], [81.4, 8.8]] },
  { id: 'trail_dust', scent: 'dust', leadsTo: 'appraisal', endLabel: 'the frame shop', points: [[74, 12], [40, 12.6], [10, 12.0], [-15, 13.0], [-24, 18.0], [-26, 19.8]] },
  { id: 'trail_diesel3', scent: 'diesel', leadsTo: 'masterkey', endLabel: 'the marina dock', points: [[-66.6, -38.6], [-66.6, -41.0], [-68.2, -43.0], [-70, -43]] }
];

export const BONUS_DEDUCTIONS = [
  { id: 'museum_stock', title: 'MUSEUM STOCK', pair: ['micro:mc_gel', 'clue:lantern'], summary: 'The green gel was the museum’s own stage stock. The ghost was built from the curator’s storeroom.' },
  { id: 'hank_cleared', title: 'HANK RAN, HE DIDN’T HAUNT', pair: ['micro:mc_badge', 'event:4'], summary: 'Hank’s flashlight points at the railing where he ran at 9:08. He was watching the ghost, not working it.' },
  { id: 'crate_route', title: 'FROM HILL TO HARBOR', pair: ['micro:mc_crate', 'micro:mc_rope'], summary: 'Drag marks down the hill and fresh rope on the dock cleat: the real lens went from the lighthouse to a boat in one night.' }
];

export const INTERROGATIONS = {
  quill: {
    name: 'MORTIMER QUILL',
    intro: 'A ghost and a forgery in the same week. I am, of course, devastated. Briefly.',
    statements: [
      { id: 'q_home', text: 'I was at home cataloguing letters every night this week.', lie: true, press: 'Letters. Many letters. One gets lost in them.', caughtBy: ['clue:oxfords', 'event:1', 'trail:trail_cedar'], truth: 'I may have walked up to check on the lighthouse. As curator. Responsibly.' },
      { id: 'q_key', text: 'My master key never leaves my waistcoat pocket.', lie: true, press: 'It’s a very secure pocket. Buttoned.', caughtBy: ['clue:masterkey', 'micro:mc_rope'], truth: 'It… fell out. At the marina. Where I was buying fish. At night.' },
      { id: 'q_replica', text: 'A replica? I had no idea anyone made copies of our lens.', lie: true, press: 'How would one even order such a thing? Absurd.', caughtBy: ['clue:appraisal'], truth: 'The museum is broke, Mr. Spencer. One lens could have kept the doors open for ten years.' },
      { id: 'q_polish', text: 'Cedar polish. My grandfather’s brand. A gentleman keeps his shoes in order.', lie: false, press: 'It comes in a little tin with a ship on it.' }
    ],
    gusLines: ['Mr. Quill, cedar polish has a very long tail. I followed it up a hill in the dark. In loafers.'],
    outro: 'I would like my lawyer and a cup of tea, in that order.'
  },
  delia: {
    name: 'DELIA FENN',
    intro: 'Look, the ghost has been great for business. That doesn’t mean I made it.',
    statements: [
      { id: 'd_tours', text: 'My night tours are sold out. People love a real haunting.', lie: false, press: 'Tripled bookings. I’m not going to apologise for that.' },
      { id: 'd_overlook', text: 'I’ve been taking tours up to the overlook every night this week.', lie: true, press: 'Well. Up near it. Close enough to see the… green.', caughtBy: ['clue:ledger'], truth: 'The overlook was booked private every night. I took my groups to the pier and pointed up at the light.' }
    ],
    gusLines: ['Ms. Fenn, your cape smells like fog machine fluid. That’s not evidence, it’s just a lifestyle.'],
    outro: 'If you catch the ghost, can it do one last tour?'
  },
  hank: {
    name: 'HANK OKAFOR',
    intro: 'I saw it with my own eyes. Green, floating, right along the rail.',
    statements: [
      { id: 'h_saw', text: 'It floated along the railing about nine, then I ran.', lie: false, press: 'I ran very fast. I am not ashamed.' },
      { id: 'h_nobody', text: 'There was nobody else on the hill. Just me and the ghost.', lie: true, press: 'Nobody. Well. I heard footsteps on the stone steps, but ghosts have feet, right?', caughtBy: ['clue:oxfords', 'event:1'], truth: 'There were footsteps on the steps. Hard shoes. Clicky. Like the curator’s.' }
    ],
    gusLines: ['Mr. Okafor, I believe you saw something. I also believe it was a bedsheet.'],
    outro: 'I’m only coming back if the ghost is in handcuffs.'
  }
};
