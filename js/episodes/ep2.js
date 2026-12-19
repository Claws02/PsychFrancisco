// Episode 02: "Murder at the Santa Barbara Surf Classic"
// Original story and characters. Morning heats at West Beach: head judge Dale "Big Wave" Barrows collapses
// at the judges' tower after his complimentary sponsor smoothie. Same data contract as ep1.js.
export { REVEAL_STAGE } from './ep1.js';

export const META = {
  id: 'ep2',
  number: '02',
  title: 'Murder at the Santa Barbara Surf Classic',
  logline: 'The head judge of the Surf Classic collapses at the West Beach tower mid-heat. The sponsor wants the contest back on by noon.',
  startHour: 8,
  start: { x: -40, z: -27.2 },
  culprit: 'brooke',
  suspects: ['brooke', 'kai', 'rex'],
  intro: [
    { who: 'gus', text: '{shawn}, Dale “Big Wave” Barrows, the head judge of the Surf Classic, collapsed at the West Beach tower and didn’t make it. Lassiter already thinks it was the defending champ.' },
    { who: 'shawn', text: 'A surf contest, a mystery and free sponsor smoothies? {gus}, this is the best worst morning ever. To West Beach!' }
  ],
  vickBrief: 'Dale Barrows, the head judge of the Surf Classic, died at the West Beach judges’ tower this morning.',
  vickSolved: 'The Classic goes on this afternoon, gentlemen, with honest judges. Good work. And yes, the sponsor’s free drinks are evidence now.',
  lines: {
    lassie: {
      before: 'It’s the champion, Spencer. Kai Makoa argued with the judge at dawn. Motive, opportunity, really good hair. Case closed.',
      after: 'Fine. The sponsor. I had her on my list. Third. Possibly fourth.'
    },
    juliet: {
      before: 'The lifeguard log says Barrows didn’t eat anything all morning. Just one drink that came up to the tower around 7:40.',
      after: 'Riptide Energy is pulling out of the whole tour. Turns out a lot of scorecards had that same green ink.'
    }
  },
  culpritSolvedLine: 'Riptide’s lawyers will be in touch. Lots of lawyers. Very energetic lawyers.',
  victory: 'Brooke Danvers is in S.B.P.D. custody, the rigged scorecards are in evidence, and the Surf Classic restarts at noon.'
};

export const NPCS = [
  { id: 'brooke', x: -45.5, z: -28.6, rotY: 0.6, look: { shirt: '#f2f2f2', jacket: '#2fbf71', pants: '#2b2f36', skin: '#e9bf9e', hair: '#d8a24a' } },
  { id: 'kai', x: -58.5, z: -34.2, rotY: 0.2, look: { shirt: '#2b7bb9', pants: '#1f3b57', skin: '#b07a52', hair: '#1c1410' } },
  { id: 'rex', x: 9.4, z: 9.6, rotY: 0.3, look: { shirt: '#ef8a3a', pants: '#5a6b78', skin: '#e0b090', hair: '#8b6b4a', hat: '#2b2b2b' } }
];

export const CLUES = [
  {
    id: 'scorecard',
    name: 'Altered Scorecard',
    location: 'WEST BEACH · JUDGES’ TOWER',
    x: -50.2,
    z: -32.6,
    scent: false,
    propType: 'paper',
    headline: 'Two kinds of ink on one heat.',
    desc: 'A heat scorecard pinned under a rock by the tower ramp. Several scores were scratched out and rewritten in green ink.',
    fact: 'Barrows’s official scores were in black pen; someone rewrote three of them in green ink to push the Riptide-sponsored surfer into the final.',
    shawnLine: 'Gus, black ink, black ink, black ink… green ink! Somebody “corrected” the judge’s math. With the judge right there.',
    gusLine: 'That green is a gel pen. Nobody on the beach uses gel pens except the sponsor tent, they hand them out with the energy drinks.',
    gusInsight: 'Gus’s Research: Riptide Energy gives away green gel pens. The sponsored surfer jumped from fourth to first after the changes.'
  },
  {
    id: 'smoothie',
    name: 'Spilled Sponsor Smoothie',
    location: 'WEST BEACH · TOWER RAMP',
    x: -53.6,
    z: -32.3,
    scent: true,
    propType: 'cup',
    headline: 'Kale, banana and something bitter.',
    desc: 'A half-finished Riptide “Green Wave” smoothie lies tipped over at the bottom of the tower ramp.',
    fact: 'The sponsor smoothie delivered to the tower was laced with crushed heart medication, enough to stop a heart within minutes.',
    shawnLine: 'Free smoothie, tipped over, judge collapsed. I’m sensing… this was not a wellness drink.',
    gusLine: '*Sniffs* Under the kale there’s a bitter, chalky note. That’s crushed foxglove-based heart medication. I sell the legal version, Shawn. You don’t put it in a smoothie.',
    gusInsight: 'Gus’s Pharma Brain: Ten crushed tablets, easily hidden by kale. Only someone who knew Barrows wasn’t a patient would risk it.'
  },
  {
    id: 'footprint',
    name: 'Logo-Sole Sandal Print',
    location: 'WEST BEACH · BEHIND THE TOWER',
    x: -48.4,
    z: -37.2,
    scent: false,
    propType: 'footprint',
    headline: 'A wave logo stamped in the wet sand.',
    desc: 'A crisp sandal print behind the tower, with a little wave logo pressed into the heel.',
    fact: 'The sandal print behind the tower carries the Riptide wave logo, a sole only issued to sponsor staff.',
    shawnLine: 'Somebody stood back here where the judges can’t see. And their shoe has a logo. Bold.',
    gusLine: 'That’s the Riptide staff sandal. They gave them to the sponsor team, not the surfers. Surfers go barefoot, Shawn.',
    gusInsight: 'Gus’s Research: Riptide issued twelve pairs of logo sandals, all to sponsor staff.'
  },
  {
    id: 'wristband',
    name: 'VIP Sponsor Wristband',
    location: 'MARINA · HARBOR OFFICE',
    x: -82.6,
    z: -33.0,
    scent: true,
    propType: 'keycard',
    headline: 'Snipped off in a hurry.',
    desc: 'A green Riptide VIP wristband, cut off with scissors, dropped behind the harbor office.',
    fact: 'A cut-off VIP sponsor wristband smelling of citrus perfume and kale was dumped at the harbor office, where the sponsor boat docked.',
    shawnLine: 'A VIP wristband, cut off and tossed. Someone wanted to stop being a VIP very quickly.',
    gusLine: '*Sniffs* Citrus perfume and kale. The same kale as the smoothie. And that perfume was all over the sponsor tent.',
    gusInsight: 'Gus’s Super Sniffer: Bergamot citrus perfume, the same one on the smoothie cup lid.'
  },
  {
    id: 'contract',
    name: 'Torn Sponsorship Contract',
    location: 'STATE ST SURF CO. · FRONT STEP',
    x: 12.6,
    z: 9.2,
    scent: false,
    propType: 'paper',
    headline: 'Clause 9: the deal dies with a scandal.',
    desc: 'A torn page of a sponsorship contract, half under the surf shop’s A-frame sign.',
    fact: 'Riptide’s tour sponsorship, worth $2 million, ends if the contest is found to be rigged. Barrows had told Rex he was going public at noon.',
    shawnLine: 'Clause nine. If the contest is rigged, the money walks. And the judge was about to say it was rigged.',
    gusLine: 'Two million dollars, Shawn. Brooke Danvers runs this account. If Barrows talked, she was done.',
    gusInsight: 'Gus’s Financial Brain: The account is Danvers’s whole bonus for the year.'
  },
  {
    id: 'log',
    name: 'Lifeguard Log',
    location: 'WEST BEACH · TOWER STEPS',
    x: -55.2,
    z: -33.4,
    scent: false,
    propType: 'clipboard',
    headline: '7:40 AM: smoothie delivered, VIP runner.',
    desc: 'The lifeguard’s clipboard hanging off the tower step, with the morning’s comings and goings.',
    fact: 'The lifeguard log shows one delivery to the judges this morning: a Riptide smoothie at 7:40 AM, “brought up by a VIP, green band.”',
    shawnLine: 'Lifeguards log everything. Sunscreen, seagulls, and one smoothie at 7:40 brought by someone with a green wristband.',
    gusLine: 'So whoever wore that VIP band handed him the drink. Not a runner, not a surfer.',
    gusInsight: 'Gus’s Timeline Check: Barrows collapsed at 7:44. Four minutes after the delivery.'
  }
];

export const DEDUCTIONS = [
  { id: 'method', title: 'THE POISONED GREEN WAVE', pair: ['smoothie', 'log'], summary: 'The only thing Barrows had all morning was the sponsor smoothie delivered at 7:40, laced with crushed heart medication. He collapsed at 7:44.' },
  { id: 'identity', title: 'SPONSOR STAFF ONLY', pair: ['footprint', 'wristband'], summary: 'The logo sandal behind the tower and the cut-off VIP band are both sponsor-staff issue, and the band carries the same perfume as the cup.' },
  { id: 'motive', title: 'A TWO-MILLION-DOLLAR CLAUSE', pair: ['scorecard', 'contract'], summary: 'The green-ink scores rigged the heat for Riptide’s surfer, and the contract dies if that comes out. Barrows was going public at noon.' }
];

export const PINEAPPLES = [
  { id: 'e2p1', name: 'Volleyball Net Pineapple', x: -60.0, z: -29.4, hint: 'Under the net on West Beach.' },
  { id: 'e2p2', name: 'Harbor Office Pineapple', x: -84.5, z: -36.8, hint: 'Behind the marina harbor office.' },
  { id: 'e2p3', name: 'Surf Shop Pineapple', x: 15.5, z: 9.0, hint: 'Outside State St Surf Co.' },
  { id: 'e2p4', name: 'Fire Ring Pineapple', x: -46.0, z: -33.0, hint: 'By the West Beach fire ring.' },
  { id: 'e2p5', name: 'Dock End Pineapple', x: -88.0, z: -52.4, hint: 'At the end of a marina slip.' }
];

export const SUSPECTS = [
  { name: 'Brooke Danvers', role: 'Riptide Energy · Contest Sponsor', status: 'Says she never left the sponsor tent.' },
  { name: 'Kai Makoa', role: 'Defending Champion', status: 'Argued with Barrows at dawn about a scoring call.' },
  { name: 'Rex Tolliver', role: 'Owner · State St Surf Co.', status: 'Barrows’s friend. Says he heard nothing all morning.' }
];

export const REVEAL_STEPS = [
  {
    speaker: 'CHIEF KAREN VICK',
    prompt: 'Mr. Spencer, Detective Lassiter wants to charge Kai Makoa. Before he does: HOW did Dale Barrows die on a beach full of witnesses?',
    choices: [
      { text: '“A rogue wave of pure kale! The spirits say… the smoothie! Delivered to the tower at 7:40, laced with crushed heart pills!”', correct: true, feedback: 'Shawn sways like a kelp forest. “The lifeguard log, the tipped cup and Gus’s nose all agree, Chief.” Lassiter quietly lowers his handcuffs.' },
      { text: '“Shark! Tiny shark. Land shark.”', correct: false, feedback: 'Gus hisses: “Shawn! The cup at the ramp and the lifeguard log!”' },
      { text: '“He was hit by a surfboard during the heat.”', correct: false, feedback: 'Juliet shakes her head. “No injuries at all, Shawn. Look at what he drank.”' }
    ]
  },
  {
    speaker: 'DET. CARLTON LASSITER',
    prompt: 'So someone brought him a drink. Every surfer, staffer and seagull on that beach had access to those smoothies, Spencer. WHO took it up?',
    choices: [
      { text: '“Kai! The champion! Jealousy! Hair envy!”', correct: false, feedback: 'Kai calls from the doorway: “I was in the water, brah. Check my leash.” Gus: “Shawn. Sandal print. Wristband.”' },
      { text: '“The spirits are showing me a little wave logo… on a sandal… and a VIP band that smells like bergamot. BROOKE DANVERS!”', correct: true, feedback: 'Gus, very proud: “Sponsor-staff sandals and a VIP band with her perfume.” Brooke’s smile freezes.' },
      { text: '“Rex Tolliver, from behind the surf wax display!”', correct: false, feedback: 'Vick: “Mr. Tolliver was opening his shop, Mr. Spencer. Focus on the evidence from the tower.”' }
    ]
  },
  {
    speaker: 'BROOKE DANVERS',
    prompt: 'Why would I hurt our own head judge? Riptide LOVES this contest. We paid for the tower!',
    choices: [
      { text: '“Because his tan was better than yours.”', correct: false, feedback: 'Gus: “Shawn. The green ink. The contract.”' },
      { text: '“Because you rigged the scores in green gel pen, and clause nine kills your two-million-dollar deal if that comes out. Barrows was going public at noon!”', correct: true, feedback: 'Juliet cuffs Brooke Danvers. “The scorecard and the torn contract are already in evidence.” Vick: “Nicely done, Psych.”' },
      { text: '“Because energy drinks are a lifestyle, not a beverage.”', correct: false, feedback: 'Shawn: “Okay, true, but not a motive. Gus, hit her with the contract.”' }
    ]
  }
];

export const TIMELINE = { startLabel: '7:30 AM', endLabel: '7:45 AM', minutes: 15, startHour: 7, startMinute: 30 };

export const TIMELINE_EVENTS = [
  { t: 0, label: 'Barrows climbs the judges’ tower' },
  { t: 2.5, label: 'Brooke leaves the sponsor tent' },
  { t: 4, label: 'Green ink: three scores rewritten' },
  { t: 7, label: 'Brooke grabs a Green Wave smoothie' },
  { t: 10, label: 'Smoothie delivered to the tower' },
  { t: 11, label: 'Brooke waits behind the tower' },
  { t: 12.5, label: 'VIP band cut off at the harbor office' },
  { t: 14, label: 'Barrows collapses' }
];

export const ECHOES = [
  {
    id: 'echo_brooke',
    castId: 'brooke',
    look: { shirt: '#f2f2f2', jacket: '#2fbf71', pants: '#2b2f36', skin: '#e9bf9e', hair: '#d8a24a' },
    keys: [
      [0, -45.5, -28.6, 'idle'],
      [2.5, -45.5, -28.6, 'walk'],
      [3.8, -50.6, -31.8, 'walk'],
      [4.0, -50.6, -32.4, 'lower'],
      [6.0, -50.6, -32.4, 'lower'],
      [7.0, -46.0, -29.0, 'walk'],
      [9.6, -52.0, -32.0, 'walk'],
      [10.0, -52.0, -32.0, 'point'],
      [11.0, -48.4, -37.0, 'idle'],
      [12.4, -82.0, -33.6, 'walk'],
      [13.0, -82.0, -33.6, 'lower'],
      [15, -80.0, -32.0, 'walk']
    ]
  },
  {
    id: 'echo_kai',
    castId: 'kai',
    look: { shirt: '#2b7bb9', pants: '#1f3b57', skin: '#b07a52', hair: '#1c1410' },
    keys: [
      [0, -58.5, -38.5, 'idle'],
      [6, -60.5, -40.5, 'walk'],
      [9, -63.5, -41.5, 'idle'],
      [15, -63.5, -41.5, 'idle']
    ]
  }
];

export const ECHO_BOAT = null;

export const MICRO_CLUES = [
  { id: 'mc_ink', x: -50.6, y: 0.2, z: -32.2, name: 'Green gel pen cap', fact: 'A green gel pen cap stamped “Riptide” lies by the scorecard. Same green as the rewritten scores.', timeHint: 4 },
  { id: 'mc_lid', x: -53.2, y: 0.12, z: -32.0, name: 'Lipstick on the lid', fact: 'Coral lipstick on the smoothie lid. Barrows didn’t wear lipstick. Someone tasted it first, or closed it.', timeHint: 7 },
  { id: 'mc_foil', x: -46.8, y: 0.06, z: -29.8, name: 'Blister-pack foil', fact: 'Ten empty foil blisters from a heart medication pack, buried shallow near the sponsor tent.', timeHint: 6 },
  { id: 'mc_leash', x: -62.4, y: 0.1, z: -40.0, name: 'Snapped surf leash', fact: 'Kai’s leash snapped in the 7:40 set. He really was in the water when the drink went up.', timeHint: 9 },
  { id: 'mc_till', x: 10.6, y: 1.3, z: 8.2, name: 'Opening-time card', fact: 'State St Surf Co. opened at 7:00 for contest wax. The till receipt shows Rex ringing sales until 8.', timeHint: 2 },
  { id: 'mc_scissors', x: -81.4, y: 0.9, z: -33.6, name: 'Sponsor scissors', fact: 'Green Riptide scissors left on the harbor office sill. They cut the wristband.', timeHint: 12.5 }
];

export const SCENTS = {
  perfume: { label: 'Bergamot citrus perfume', color: '#ffd166' },
  kale: { label: 'Kale and bitter almond', color: '#8fe388' },
  wax: { label: 'Coconut surf wax', color: '#ff9fb2' },
  sunscreen: { label: 'Zinc sunscreen', color: '#7fe7ff' }
};

export const SCENT_TRAILS = [
  { id: 'trail_perfume', scent: 'perfume', leadsTo: 'wristband', endLabel: 'the harbor office', points: [[-46, -29.4], [-56, -31.5], [-66, -33.2], [-74, -33.8], [-81.8, -33.2]] },
  { id: 'trail_kale', scent: 'kale', leadsTo: 'smoothie', endLabel: 'the tower ramp', points: [[-45.8, -28.4], [-48.5, -30.2], [-51.2, -31.6], [-53.4, -32.2]] },
  { id: 'trail_wax', scent: 'wax', leadsTo: 'contract', endLabel: 'the surf shop step', points: [[-40, -24], [-20, -21], [0, -19], [6, -8], [9, 4], [12.4, 9]] },
  { id: 'trail_sunscreen', scent: 'sunscreen', leadsTo: 'footprint', endLabel: 'behind the tower', points: [[-52.2, -36.6], [-50.4, -37.2], [-48.6, -37.2]] }
];

export const BONUS_DEDUCTIONS = [
  { id: 'four_minutes', title: 'FOUR MINUTES', pair: ['clue:log', 'event:7'], summary: 'Delivered at 7:40, collapsed at 7:44. The timeline and the lifeguard log leave no room for anyone else.' },
  { id: 'empty_blisters', title: 'TEN EMPTY BLISTERS', pair: ['micro:mc_foil', 'clue:smoothie'], summary: 'Ten empty blisters near the sponsor tent, ten crushed tablets in the Green Wave.' },
  { id: 'kai_cleared', title: 'THE CHAMP WAS SURFING', pair: ['micro:mc_leash', 'event:4'], summary: 'Kai’s leash snapped in the water during the set when the drink went up. Lassiter’s favourite suspect was mid-wave.' }
];

export const INTERROGATIONS = {
  brooke: {
    name: 'BROOKE DANVERS',
    intro: 'This is a tragedy for the whole Riptide family. I have a press call in ten minutes.',
    statements: [
      { id: 'b_tent', text: 'I was in the sponsor tent all morning, greeting VIPs.', lie: true, press: 'Greeting. Smiling. Handing out pens. Normal sponsor things.', caughtBy: ['clue:footprint', 'event:5', 'trail:trail_sunscreen'], truth: 'I walked to the tower once. To say good morning to Dale. That’s all.' },
      { id: 'b_band', text: 'My VIP band? I must have lost it somewhere on the beach.', lie: true, press: 'They come off all the time. Cheap elastic.', caughtBy: ['clue:wristband', 'micro:mc_scissors'], truth: 'I cut it off. I didn’t want people to think I was… involved.' },
      { id: 'b_scores', text: 'Scores are the judges’ business. Riptide never touches the results.', lie: true, press: 'We sponsor. We don’t score. Totally separate.', caughtBy: ['clue:scorecard', 'micro:mc_ink'], truth: 'Dale was going to make a scene about a few numbers. It would have ruined the tour.' },
      { id: 'b_perfume', text: 'It’s bergamot. Riptide’s signature scent. We spray the whole tent.', lie: false, press: 'Our brand team calls it “citrus confidence.”' }
    ],
    gusLines: ['Ms. Danvers, bergamot has excellent projection. I could follow it to Ventura. I basically just did, to the harbor office.'],
    outro: 'Talk to my lawyers. They’re on the sponsor boat.'
  },
  kai: {
    name: 'KAI MAKOA',
    intro: 'Dale was tough on me but he was fair. I didn’t do this, brah.',
    statements: [
      { id: 'k_argue', text: 'Yeah, we argued at dawn. He docked me for a late drop-in. Fair call.', lie: false, press: 'I yelled a little. I said sorry after. Everyone saw.' },
      { id: 'k_water', text: 'I never went near the tower after the argument.', lie: true, press: 'I mean… I walked past it. To get to the water. Different thing.', caughtBy: ['micro:mc_leash', 'event:4'], truth: 'I paddled in once when my leash snapped. I saw a lady in green walking away from the tower ramp.' }
    ],
    gusLines: ['Kai, that’s zinc sunscreen on your nose, not guilt. Totally different SPF.'],
    outro: 'Heat four’s about to start. If they restart it.'
  },
  rex: {
    name: 'REX TOLLIVER',
    intro: 'Dale was my best friend for twenty years. Ask me anything.',
    statements: [
      { id: 'r_shop', text: 'I was in the shop since seven selling wax. Didn’t see a thing.', lie: false, press: 'Contest days are the best days for wax. Ask the till.' },
      { id: 'r_secret', text: 'Dale never talked to me about the contest.', lie: true, press: 'We talked about… fishing. Mostly fishing.', caughtBy: ['clue:contract'], truth: 'He told me last night he was going public at noon about the green scores. He was scared of the sponsor.' }
    ],
    gusLines: ['Mr. Tolliver, you smell like coconut wax and grief. I’m sorry about your friend.'],
    outro: 'Find who did it. Please.'
  }
};
