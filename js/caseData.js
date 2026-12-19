// Complete Case 01: "The Wharf of Wall Street"
// 6 physical 3D clues, 5 hidden Golden Pineapples, 3 Red-String Deductions,
// 6 interactive NPCs, and a 3-stage Psychic Reveal Confrontation.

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
