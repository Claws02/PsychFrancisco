// Episode 01: "The Wharf of Wall Street"
// 6 physical 3D clues, 5 hidden Golden Pineapples, 3 Red-String Deductions,
// 3 suspects with interrogations, and a 3-stage Psychic Reveal Confrontation.

export const CLUES = [
  {
    id: 'railing',
    name: 'Scuffed Seaward Railing',
    location: 'STEARNS WHARF · WEST EDGE',
    x: -6.2,
    z: -52.5,
    scent: false,
    propType: 'scrape',
    headline: 'Someone leaned over the edge—fast.',
    desc: 'Deep fresh gouges along the outer wooden lip of the pier railing, facing the water instead of the walkway.',
    fact: 'Fresh metal scrape marks on the seaward edge of the pier railing—something heavy was lowered to a boat below.',
    shawnLine: 'Whoa. Look at the outer lip of the rail. Fresh brass scratches facing the water. Whoever took that necklace didn’t sprint down the pier—they dropped it over the side!',
    gusLine: 'Wait a second—those scratches are on the ocean side, with traces of marine-grade brass clasp polish. Someone lowered the case to a waiting boat.',
    gusInsight: 'Gus’s Lab Note: Brass polish residue matches a custom nautical lockbox—standard on luxury marina tenders.'
  },
  {
    id: 'thread',
    name: 'Cobalt Velvet Fiber',
    location: 'STEARNS WHARF · PIER BENCH',
    x: 6.4,
    z: -48.0,
    scent: true,
    propType: 'thread',
    headline: 'A ridiculously expensive blue thread.',
    desc: 'A vivid cobalt-blue velvet fiber snagged on a splintered bench slat near the pier lamp.',
    fact: 'A cobalt velvet thread carrying Tahitian sandalwood cologne is caught on the pier bench.',
    shawnLine: 'Hello, gorgeous! A shiny blue fiber snagged right on the bench. Definitely not standard-issue S.B.P.D. polyester.',
    gusLine: 'Hold on—*sniffs dramatically*—that’s not cotton. That’s Italian cobalt velvet, and it’s soaked in $400-an-ounce Tahitian sandalwood cologne!',
    gusInsight: 'Gus’s Super Sniffer: Tahitian sandalwood + sea salt. The same cologne worn by someone sitting at the Harbor Breeze Cafe.'
  },
  {
    id: 'footprint',
    name: 'Damp Loafer Print',
    location: 'STEARNS WHARF · END OF PIER',
    x: 0.8,
    z: -60.5,
    scent: false,
    propType: 'footprint',
    headline: 'Size 10 Italian leather, pointed inland.',
    desc: 'The pier planks are bone dry except for one crisp, damp shoe print with a distinctive split-heel tread.',
    fact: 'A damp size-10 designer loafer print with a split heel points away from the water—not a sneaker or work boot.',
    shawnLine: 'Dry planks everywhere, except one damp size-10 loafer print heading back toward the promenade. Someone climbed up a ladder with wet shoes.',
    gusLine: 'Look at that tread pattern—hand-stitched Italian driving loafers. Nobody wears $600 loafers to fish on Stearns Wharf unless they own a yacht.',
    gusInsight: 'Gus’s Research: That split-heel sole is exclusive to Bellini Yachting Loafers.'
  },
  {
    id: 'receipt',
    name: 'Crumpled Insurance Rider',
    location: 'HARBOR BREEZE CAFE · PATIO',
    x: -24.5,
    z: -29.5,
    scent: false,
    propType: 'paper',
    headline: 'Double coverage signed yesterday.',
    desc: 'A torn café napkin wrapped around a printed marine-insurance endorsement tucked under a patio table.',
    fact: 'Victor Sterling doubled the theft insurance on the emerald necklace to $500,000 just 48 hours before the heist.',
    shawnLine: 'Ooh, spicy! Somebody left an insurance rider under the espresso table. Victor Sterling doubled the theft payout on his own necklace two days ago!',
    gusLine: 'Shawn, look at the underwriting clause! The policy pays out double—$500,000—ONLY if the necklace is stolen during a public charity exhibition.',
    gusInsight: 'Gus’s Financial Brain: Sterling’s hedge fund took a massive hit last quarter. He needed $500k liquid cash by Friday.'
  },
  {
    id: 'keyfob',
    name: 'Salt-Crusted Marina Keycard',
    location: 'SANDY BEACH · UNDER PIER',
    x: 15.5,
    z: -38.5,
    scent: true,
    propType: 'keycard',
    headline: 'Slip #4B — Private Tender Access.',
    desc: 'Half-buried in the wet sand near the waterline sits a plastic marina dock pass smelling faintly of two-stroke diesel.',
    fact: 'A dropped marina dock pass for Slip #4B—registered to Victor Sterling’s dinghy—smells of fresh diesel and sandalwood.',
    shawnLine: 'Boom! Marina Slip 4B keycard washed up right by the tide line. Still has sand in the magnetic stripe.',
    gusLine: '*Sniffs card* Fresh marine diesel and... wait for it... Tahitian sandalwood! Whoever piloted the getaway dinghy dropped their slip pass right here.',
    gusInsight: 'Gus’s Super Sniffer: Matches the exact sandalwood cologne on the cobalt velvet thread from the pier bench!'
  },
  {
    id: 'logbook',
    name: 'S.B.P.D. Harbor Dispatch Note',
    location: 'S.B.P.D. · FRONT COURTYARD',
    x: 37.5,
    z: -5.5,
    scent: false,
    propType: 'clipboard',
    headline: 'The alibi has a 12-minute hole.',
    desc: 'A harbor patrol timing sheet resting on the S.B.P.D. patrol cruiser hood.',
    fact: 'Harbor Patrol logged an unlit dinghy leaving Slip #4B at 2:14 PM—the exact 12 minutes Victor Sterling claimed he was “on a phone call.”',
    shawnLine: 'Aha! Lassie left the harbor dispatch sheet right on his cruiser hood. An unlit dinghy zipped out of Slip 4B at 2:14 PM sharp.',
    gusLine: '2:14 PM! That’s the exact twelve-minute window when Victor Sterling vanished from the charity tent and Marina Vance saw a blue jacket near the railing.',
    gusInsight: 'Gus’s Timeline Check: 2:14 PM departure from Slip 4B + 4 minutes to the pier pilings = 2:18 PM handoff.'
  }
];

export const DEDUCTIONS = [
  {
    id: 'method',
    title: 'THE WATERFRONT DROP',
    pair: ['railing', 'footprint'],
    summary: 'The thief didn’t run past security—they lowered the emerald lockbox over the seaward railing to a waiting dinghy, then climbed back up in wet Italian loafers.'
  },
  {
    id: 'identity',
    title: 'THE SANDALWOOD MATCH',
    pair: ['thread', 'keyfob'],
    summary: 'The cobalt velvet fiber from the pier and the Slip #4B marina pass both carry the same $400 Tahitian sandalwood cologne—linking Victor Sterling directly to the drop.'
  },
  {
    id: 'motive',
    title: 'INSIDE INSURANCE JOB',
    pair: ['receipt', 'logbook'],
    summary: 'Sterling doubled the necklace’s theft payout 48 hours ago and slipped away during a 12-minute gap at 2:14 PM to stage the heist of his own emerald necklace!'
  }
];

export const PINEAPPLES = [
  { id: 'p1', name: 'Pier End Pineapple', x: -6.8, z: -63.0, hint: 'Hidden near the end of Stearns Wharf.' },
  { id: 'p2', name: 'Psych Porch Pineapple', x: -39.5, z: 7.5, hint: 'Tucked beside the Psych agency office.' },
  { id: 'p3', name: 'Beach Umbrella Pineapple', x: -42.0, z: -38.0, hint: 'Chilling on the west Santa Barbara beach.' },
  { id: 'p4', name: 'S.B.P.D. Cruiser Pineapple', x: 48.5, z: -2.0, hint: 'Behind the S.B.P.D. headquarters.' },
  { id: 'p5', name: 'Harbor Cafe Pineapple', x: -16.5, z: -28.0, hint: 'Next to the Harbor Breeze Cafe patio.' }
];

export const SUSPECTS = [
  { name: 'Victor Sterling', role: 'Hedge Fund Magnate & Necklace Owner', status: 'Claims he was on a call at Harbor Breeze Cafe.' },
  { name: 'Marina Vance', role: 'Gallery Assistant at Stearns Wharf', status: 'Nervous eyewitness who saw a blue jacket near the rail.' },
  { name: 'Captain Sal', role: 'Harbor Fisherman', status: 'Saw an unlit dinghy slide under the pier pilings at 2:15 PM.' }
];

export const REVEAL_STEPS = [
  {
    speaker: 'CHIEF KAREN VICK',
    prompt: 'Mr. Spencer, Detective Lassiter is ready to arrest the gallery assistant Marina Vance. If the spirits have something to say, now is the time. HOW did the emerald necklace leave the pier without passing our patrol cars?',
    choices: [
      {
        text: '“I’m getting a vision of... saltwater and brass! The thief lowered the lockbox over the seaward railing to a waiting dinghy!”',
        correct: true,
        feedback: 'Shawn touches his temple dramatically. “The gouges on the outer railing and the damp loafer print prove it went down to the water, Chief!” Lassiter scowls, impressed despite himself.'
      },
      {
        text: '“A trained seagull carried it off to Montecito! Wait—no, a pelican!”',
        correct: false,
        feedback: 'Gus whispers: “Shawn, stop! Check the railing scrape and the damp footprint on the pier!”'
      },
      {
        text: '“Marina hid it inside the ice cream kiosk freezer.”',
        correct: false,
        feedback: 'Chief Vick arches an eyebrow. “We already checked the freezer, Mr. Spencer. Try looking at the physical evidence on the pier.”'
      }
    ]
  },
  {
    speaker: 'DET. CARLTON LASSITER',
    prompt: 'Fine, Spencer—say it went onto a boat. That still doesn’t tell us WHO was on the pier. Everyone at the gala was wearing fancy clothes!',
    choices: [
      {
        text: '“Captain Sal! He’s been plotting this from his bait shack!”',
        correct: false,
        feedback: 'Juliet shakes her head. “Sal wears rubber boots, Shawn—and he definitely doesn’t wear $400 cologne.”'
      },
      {
        text: '“My psychic nose—actually, Gus’s nose—is picking up Tahitian sandalwood! The cobalt velvet thread AND the Slip #4B marina pass both belong to VICTOR STERLING!”',
        correct: true,
        feedback: 'Gus steps forward proudly: “That’s right. Tahitian sandalwood, Italian cobalt velvet, and a Slip #4B dinghy pass.” Victor Sterling suddenly looks very pale.'
      },
      {
        text: '“It was a phantom surfer from Ventura!”',
        correct: false,
        feedback: 'Lassiter groans. “I’m arresting you for wasting police time, Spencer. Think about the velvet fiber and the marina keycard!”'
      }
    ]
  },
  {
    speaker: 'VICTOR STERLING',
    prompt: 'This is absurd! Why on earth would I steal my OWN emerald necklace?! I’m a billionaire—well, practically!',
    choices: [
      {
        text: '“Because you forgot where you parked your yacht.”',
        correct: false,
        feedback: 'Gus nudges you. “Shawn, remember the crumpled paper we found at Harbor Breeze Cafe!”'
      },
      {
        text: '“Because your fund is tanking! You doubled the theft insurance to $500,000 forty-eight hours ago, slipped out at 2:14 PM, and staged your own heist!”',
        correct: true,
        feedback: 'Juliet snaps the cuffs on Victor Sterling! “Harbor Patrol logged your dinghy at 2:14 PM, Mr. Sterling—and we found the emerald lockbox in Slip #4B!” Chief Vick nods: “Nicely done, Psych.”'
      },
      {
        text: '“Because emeralds clash with your cobalt velvet jacket.”',
        correct: false,
        feedback: 'Shawn grins: “Okay, they DO clash, Gus, don’t be a hater—but let’s hit him with the real financial motive!”'
      }
    ]
  }
];

// ---------------------------------------------------------------------------
// Phase 3: Shawn's Vision + Gus's Sniffer data for Episode 01
// ---------------------------------------------------------------------------

// The 2:10–2:25 PM window the Vision timeline scrubs through. t is minutes after 2:10.
export const TIMELINE = { startLabel: '2:10 PM', endLabel: '2:25 PM', minutes: 15, startHour: 14, startMinute: 10 };

export const TIMELINE_EVENTS = [
  { t: 0, label: 'Victor sits down at Harbor Breeze “for a call”' },
  { t: 2.5, label: 'Victor slips onto the promenade' },
  { t: 4, label: 'Unlit dinghy leaves Slip 4B' },
  { t: 6, label: 'Lockbox lowered over the west railing' },
  { t: 8, label: 'Handoff under the pilings' },
  { t: 9.5, label: 'Wet loafers climb the end-of-pier ladder' },
  { t: 12, label: 'Marina keycard dropped on the beach' },
  { t: 14.5, label: 'Victor back at the cafe table' }
];

// Holographic re-enactments shown only in Vision. keys: [t, x, z, pose]. Poses: idle, walk, sit, lower, climb, point.
export const ECHOES = [
  {
    id: 'echo_victor',
    castId: 'victor',
    look: { shirt: '#f5f5f5', jacket: '#2552a8', tie: '#f4c84a', pants: '#1e2736', skin: '#dfae8c', hair: '#4a433d' },
    keys: [
      [0, -22.5, -26.2, 'sit'],
      [1.8, -22.5, -26.2, 'sit'],
      [2.6, -14, -27.6, 'walk'],
      [4.6, 0, -34.6, 'walk'],
      [5.6, -5.4, -50.5, 'walk'],
      [6.0, -6.0, -52.5, 'lower'],
      [7.8, -6.0, -52.5, 'lower'],
      [8.8, 0.8, -63.6, 'walk'],
      [9.3, 0.8, -64.4, 'climb'],
      [9.9, 0.8, -61.0, 'walk'],
      [11.0, 2.0, -36.5, 'walk'],
      [12.0, 15.2, -38.2, 'point'],
      [12.6, 15.2, -38.2, 'point'],
      [14.4, -22.5, -26.2, 'walk'],
      [15, -22.5, -26.2, 'sit']
    ]
  },
  {
    id: 'echo_marina',
    castId: 'marina',
    look: { shirt: '#d96b59', pants: '#2b3947', skin: '#d8a484', hair: '#4a2b20' },
    keys: [
      [0, 2.5, -46.5, 'idle'],
      [5.6, 2.5, -46.5, 'idle'],
      [6.1, 1.6, -48.0, 'point'],
      [8.0, 1.6, -48.0, 'point'],
      [9.0, 2.5, -46.5, 'idle'],
      [15, 2.5, -46.5, 'idle']
    ]
  }
];

// The getaway dinghy, also as a hologram: [t, x, z]
export const ECHO_BOAT = [
  [0, 46, -60],
  [4, 40, -56],
  [6.5, -8.6, -53.2],
  [9.0, -8.6, -53.2],
  [9.6, 0.8, -66.5],
  [10.2, 0.8, -66.5],
  [14, 44, -74],
  [15, 50, -78]
];

// Micro-clues: only visible in Shawn's Vision. Tap or click one to inspect and snap a Polaroid.
export const MICRO_CLUES = [
  { id: 'mc_brass', x: -6.1, y: 1.0, z: -51.4, name: 'Brass smudge on the post', fact: 'Marine brass polish is smeared on the railing post: something metal was braced here, low and heavy.', timeHint: 6 },
  { id: 'mc_ladder', x: 0.8, y: 0.6, z: -64.6, name: 'Wet ladder rungs', fact: 'The end-of-pier ladder rungs are still wet on a dry afternoon. Someone climbed up from the water.', timeHint: 9.5 },
  { id: 'mc_cup', x: -21.7, y: 0.6, z: -27.0, name: 'Full espresso, stone cold', fact: 'Victor’s espresso is full and stone cold. He never sat long enough to drink it.', timeHint: 1 },
  { id: 'mc_tide', x: -5.2, y: 1.7, z: -40.25, name: 'Circled tide chart', fact: 'The tide chart at Sal’s Bait has 2:15 PM circled: high tide, just enough water for a dinghy under the pier.', timeHint: 5 },
  { id: 'mc_glove', x: 13.8, y: 0.08, z: -37.6, name: 'Sandy velvet glove', fact: 'A single cobalt velvet glove lies in the sand, same fabric as the thread on the pier bench.', timeHint: 12 },
  { id: 'mc_napkin', x: -26.2, y: 0.56, z: -27.4, name: 'Napkin sketch', fact: 'A napkin sketch of Stearns Wharf with an X at the west railing and “2:16” written beside it.', timeHint: 6 }
];

// Gus's scent trails: followable ribbons that drift through the air. Colour + text label, never colour alone.
export const SCENTS = {
  cologne: { label: 'Tahitian sandalwood cologne', color: '#ff7ac8' },
  diesel: { label: 'Two-stroke marine diesel', color: '#a78bff' },
  espresso: { label: 'Burnt espresso', color: '#e39a52' },
  seasalt: { label: 'Fresh sea salt', color: '#7fe7ff' }
};

export const SCENT_TRAILS = [
  {
    id: 'trail_cologne', scent: 'cologne', leadsTo: 'thread', endLabel: 'the pier bench',
    points: [[-22.5, -26.2], [-15, -27.4], [-6, -29.5], [0, -34.5], [3.5, -41], [6.0, -47.4]]
  },
  {
    id: 'trail_diesel', scent: 'diesel', leadsTo: 'keyfob', endLabel: 'the tide line under the pier',
    points: [[7.5, -44.5], [9.2, -41.5], [12.0, -39.6], [15.2, -38.6]]
  },
  {
    id: 'trail_espresso', scent: 'espresso', leadsTo: 'receipt', endLabel: 'a patio table',
    points: [[-20.5, -29.4], [-22.0, -28.2], [-23.6, -29.0], [-24.4, -29.4]]
  },
  {
    id: 'trail_seasalt', scent: 'seasalt', leadsTo: 'footprint', endLabel: 'the end of the pier',
    points: [[0.8, -64.6], [0.8, -62.6], [0.8, -60.6]]
  }
];

// ---------------------------------------------------------------------------
// Phase 4: corkboard bonus theories, interrogations, reveal staging
// ---------------------------------------------------------------------------
// Card ids on the corkboard: clue:<id>, micro:<id>, event:<index>, trail:<id>, suspect:<id>.
// The three core DEDUCTIONS above still unlock the reveal; bonus theories raise the detective rank.
export const BONUS_DEDUCTIONS = [
  {
    id: 'alibi_hole',
    title: 'THE 12-MINUTE HOLE',
    pair: ['clue:logbook', 'event:1'],
    summary: 'Victor swore he was on a call at the cafe from 2:10 to 2:25, but the reconstruction puts him on the promenade at 2:12, right as the dinghy left Slip 4B.'
  },
  {
    id: 'cold_espresso',
    title: 'NEVER DRANK A SIP',
    pair: ['micro:mc_cup', 'clue:receipt'],
    summary: 'A full, stone-cold espresso next to the insurance rider: Victor parked his “alibi” at the table and walked away within a minute.'
  },
  {
    id: 'sandalwood_trail',
    title: 'FOLLOW THE SANDALWOOD',
    pair: ['trail:trail_cologne', 'micro:mc_glove'],
    summary: 'Gus tracked the sandalwood from Victor’s cafe seat to the pier, and the sandy velvet glove carries the same scent. One man, one route.'
  }
];

// Suspect interrogations. A statement with `lie: true` is caught by presenting any card in `caughtBy`.
// `press` gives more detail (and a nervous tell); `truth` replaces the statement once the lie is caught.
export const INTERROGATIONS = {
  victor: {
    name: 'VICTOR STERLING',
    intro: 'Make it quick. My necklace is gone and my lawyers bill by the minute.',
    statements: [
      {
        id: 'v_call',
        text: 'I was on a conference call at Harbor Breeze from 2:10 until the alarms went off.',
        lie: true,
        press: 'A long call. With… London. They’re very thorough in London.',
        caughtBy: ['clue:logbook', 'event:1', 'micro:mc_cup'],
        truth: 'Fine! I stepped away for a few minutes. To stretch. Along the… pier.'
      },
      {
        id: 'v_boat',
        text: 'I haven’t been near the marina in weeks. I don’t even like boats.',
        lie: true,
        press: 'Boats are loud and they smell like diesel. Why would I own one?',
        caughtBy: ['clue:keyfob', 'trail:trail_diesel'],
        truth: 'The tender in Slip 4B is in my name. My accountant handles it. Mostly.'
      },
      {
        id: 'v_insured',
        text: 'The insurance? Routine paperwork. I update every policy before an exhibition.',
        lie: true,
        press: 'Doubling the theft payout two days before is… routine. For prudent people.',
        caughtBy: ['clue:receipt'],
        truth: 'The fund had a rough quarter. Five hundred thousand would have bought us time.'
      },
      { id: 'v_cologne', text: 'This? Tahitian sandalwood. A gentleman should smell like success.', lie: false, press: 'Four hundred dollars an ounce, if you must know.' }
    ],
    gusLines: [
      'That sandalwood has a sillage you can track across a pier. I would know, I can track a churro across a county.',
      'Mr. Sterling, did you hear about Pluto? That’s messed up. Also messed up: lying to two detectives.'
    ],
    outro: 'I’m not saying another word without my attorney.'
  },
  marina: {
    name: 'MARINA VANCE',
    intro: 'I already told Detective Lassiter everything! Am I in trouble?',
    statements: [
      { id: 'm_jacket', text: 'I saw a blue jacket by the west railing a little after 2:15.', lie: false, press: 'Cobalt, really bright. Velvet, maybe? It caught the sun.' },
      {
        id: 'm_left',
        text: 'I left the pier right after that and didn’t see anything else.',
        lie: true,
        press: 'I mean… I was on my break. I was not on my phone. Much.',
        caughtBy: ['event:5', 'micro:mc_ladder'],
        truth: 'Okay, I stayed. Someone climbed up the end ladder, soaking wet. I thought I’d be blamed.'
      }
    ],
    gusLines: ['Ma’am, your hands are shaking. That’s either nerves or about four espressos. I’m a pharmaceutical rep, I notice these things.'],
    outro: 'Can I go back to the gallery now?'
  },
  sal: {
    name: 'CAPTAIN SAL',
    intro: 'Forty years on this wharf. Ask your questions.',
    statements: [
      { id: 's_dinghy', text: 'Unlit dinghy slid under the pilings around 2:15. No running lights. Amateur.', lie: false, press: 'High tide. You can only tuck a boat under there when the water’s up.' },
      {
        id: 's_nothing',
        text: 'Didn’t see who was in it. My eyes aren’t what they were.',
        lie: true,
        press: 'Could’ve been anybody. Fella in a nice suit, maybe. Don’t quote me.',
        caughtBy: ['micro:mc_tide', 'event:3'],
        truth: 'It was Sterling’s kid driver, the one who parks his tender. He waved at me. Fella in the suit lowered a box down.'
      }
    ],
    gusLines: ['Captain, you smell like bait and regret. Mostly bait.'],
    outro: 'Tide’s turning. I’ve got lines to check.'
  }
};

// Where everyone stands for the reveal outside S.B.P.D., and the camera cuts.
export const REVEAL_STAGE = {
  // Staged inside the S.B.P.D. bullpen (room coordinates; door on +z). Each entry: [x, z, yaw];
  // yaw 0 faces +z (the door), PI/2 faces +x.
  room: 'sbpd',
  cast: {
    shawn: [2.2, 1.6, 1.57],
    gus: [1.3, 2.9, 1.2],
    vick: [5.0, 0.2, -1.9],
    juliet: [4.4, -0.9, -1.35],
    lassie: [6.1, -0.6, -1.75],
    culprit: [6.8, 2.4, -1.95]
  },
  shots: [
    { pos: [3.8, 2.6, 6.0], look: [4.0, 1.1, 0.8] }, // wide on the bullpen
    { pos: [2.6, 1.75, 2.5], look: [5.0, 1.6, 0.2] }, // Chief Vick close
    { pos: [4.4, 1.75, 2.9], look: [2.2, 1.65, 1.6] }, // Shawn close (psychic pose)
    { pos: [4.1, 1.8, 3.7], look: [6.8, 1.6, 2.4] } // Victor reaction
  ]
};

// ---------------------------------------------------------------------------
// Phase 6: episode metadata, suspects on the map and officer lines
// ---------------------------------------------------------------------------
// Text may use {cast} tokens ({shawn}, {gus}, {vick.name}); main.js resolves them with castText().
export const META = {
  id: 'ep1',
  number: '01',
  title: 'The Wharf of Wall Street',
  logline: 'A $250,000 emerald necklace vanished from Stearns Wharf in broad daylight. Chief Vick wants answers before the press arrives.',
  startHour: 15.5,
  start: { x: -4, z: -26.6 },
  culprit: 'victor',
  suspects: ['victor', 'marina', 'sal'],
  intro: [
    { who: 'gus', text: '{shawn}, Chief Vick just called. A $250,000 emerald necklace vanished from Stearns Wharf! Please, let’s actually inspect the clues before you start waving your hands at your temple.' },
    { who: 'shawn', text: 'Relax, {gus}! We’ve got the Blueberry right here, my Vision (V) is razor sharp, and your Super Sniffer (TAB then V) is practically a superpower. Let’s hit the pier!' }
  ],
  vickBrief: 'A $250,000 emerald necklace vanished from Stearns Wharf.',
  vickSolved: 'Excellent work on the Sterling case, gentlemen. Enjoy the Santa Barbara sunshine, and try not to invoice us for smoothies.',
  lines: {
    lassie: {
      before: 'Stay off my crime scene, Spencer! Obviously the gallery assistant took the emeralds, and no, you cannot read the harbor dispatch sheet I left on my cruiser hood!',
      after: 'Don’t get smug, Spencer. I was ten seconds away from pulling Sterling’s insurance records myself.'
    },
    juliet: {
      before: 'Hi {shawn}, hi {gus}! Keep an eye on the sand right under the pier and the Harbor Breeze Cafe. Victor Sterling was pacing over there right after the gala.',
      after: 'That Tahitian sandalwood callout was brilliant, {gus}! Seriously, how do you know every cologne ever made?'
    }
  },
  culpritSolvedLine: 'I have nothing to say to you. My attorney is on his way.',
  victory: 'Victor Sterling is in S.B.P.D. custody and the emerald necklace was recovered from Slip #4B.'
};

// Suspects and witnesses placed in the world for this episode (officers live in the S.B.P.D. bullpen)
export const NPCS = [
  { id: 'marina', x: 2.5, z: -46.5, rotY: -0.4, look: { shirt: '#d96b59', pants: '#2b3947', skin: '#d8a484', hair: '#4a2b20' } },
  { id: 'sal', x: -4.8, z: -38.8, rotY: 0.6, look: { shirt: '#e6b84c', pants: '#2f4b5e', skin: '#c98e68', hair: '#c9c9c9', hat: '#2c4f63' } },
  { id: 'victor', x: -22.5, z: -26.2, rotY: 0.25, look: { shirt: '#f5f5f5', jacket: '#2552a8', tie: '#f4c84a', pants: '#1e2736', skin: '#dfae8c', hair: '#4a433d' } }
];
