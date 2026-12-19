# Roadmap: the 8-pillar upgrade

Caleb's spec (Dec 19, 2026) is delivered as one PR per phase. Each PR leaves the game playable on GitHub Pages.
Status key: ✅ merged-ready (PR open) · ⏳ next · ○ planned

| # | Phase | Spec pillars | Status |
|---|---|---|---|
| 1 | Foundation: engine module, pause + settings, quality presets, gamepad, touch layout, safe areas, WebGL fallback, crash banner, v3 saves, docs, smoke tests | 8 (partly 1) | ✅ PR #1 |
| 2 | Visuals: canvas PBR textures, GLSL ocean with foam + depth colour, sky dome with sun/moon/clouds, 4 time-of-day states with smooth transitions + streetlights/windows/headlights, EffectComposer (bloom + vision vignette/chromatic aberration) on the quality toggle, InstancedMesh props, spatial-grid collision | 1 | ✅ PR #2 |
| 3 | Shawn's Vision (freeze-frame zoom, desaturate, holographic memory echoes, 2:10–2:25 PM timeline scrubber, raycast micro-clues, Polaroid snapshots) and Gus's Sniffer (3D ribbon scent trails by scent type, Gus-only deductions) | 3 | ✅ PR #3 |
| 4 | Drag-and-drop corkboard with live Polaroids and SVG red string; interrogation two-shot (Question / Press / Present evidence, nervous tells, Gus lines); theatrical reveal with camera cuts and S+ to C rank | 4 | ✅ PR #4 |
| 5 | Districts: Stearns Wharf, Marina + slips, West Beach + lifeguard tower, Harbor Breeze Cafe, State Street, Lighthouse overlook hill, Psych Agency, S.B.P.D. Interiors by door fade: Psych office, S.B.P.D. bullpen + interrogation room, cafe | 2 | ✅ PR #5 |
| 6 | Episodes 02 and 03, filing-cabinet episode select with per-episode saves, 15 golden pineapples + shelf, Blueberry checkpoint runs and smoothie deliveries with local best times, context banter; dialogue moved to `{cast}` templates | 5 | ✅ PR #6 |
| 7 | Blueberry: suspension tilt, skid marks, drift smoke, reverse/brake/headlights, 3-station procedural radio (Q). City AI: pedestrians that sidestep, joggers, gulls, sailboats, patrol cruisers with lightbars | 6 | ✅ PR #7 |
| 8 | Adaptive music stems (explore / cruise / focus / interrogation / reveal), surface footsteps, surf, gulls, engine revs, shutter; final baseline audit; release zip | 7, 8 | ✅ PR #8 |

## Decisions
- **Show names stay** (Caleb, Dec 19 2026). Personal fan game; not in the CLAWGames App Store build; original art/code only. Names live in `js/cast.js`; dialogue moves to `{token}` templates in phase 6.
- **Interiors use a door fade** into a separate room scene (better iPhone performance than cutaway roofs).
- **Quality presets**: phones default to Medium, desktops to High. Post-processing (phase 2) is off on Low.
- **Testing**: no WebGL in the cloud browser, so each PR ships a headless smoke test plus a phone preview link; pixels are checked on Caleb's iPhone.

## Log
### Phase 1: Foundation (Dec 19, 2026)
Done:
- `js/engine.js`: renderer factory with a WebGL-unavailable screen (the live site previously showed a dead Start button), quality presets, context-loss screen, crash banner (`?debug=1` shows the error), auto-pause on background/lock/tab switch.
- `js/settings.js` + `js/menus.js`: Settings (quality Low/Medium/High, music and SFX volume, mute, reduce motion, haptics, camera sensitivity, invert Y), saved separately from case progress. Pause menu (Resume · Settings · Controls · Restart episode · Quit to title) from P, Esc, the ❚❚ button or gamepad Start.
- `js/input.js`: one input layer for keyboard, touch and Gamepad API. Right stick orbits the camera; triggers drive.
- `js/save.js`: v3 saves with per-episode records; v2 saves migrate automatically.
- `js/cast.js`: names and roles in one place.
- Audio now has separate music and SFX buses; suspends while paused.
- Touch layout: bigger thumb buttons (48–72 px), driving buttons (horn, handbrake) swap in while driving, desktop ability bar hidden on touch, everything inside the iPhone safe areas.
- CSP meta, `.nojekyll`, removed unused prototype `game.js`, escaped data in HTML strings.
- `tools/smoke`: headless jsdom test with stubbed WebGL; 5 scenarios.

Next: phase 2 (visuals).

Follow-ups noticed: main.js is still large; it gets split as each phase extracts its system (vision, corkboard, interrogation, vehicle).

### Phase 2: Visuals (Dec 19, 2026)
Done:
- `js/textures.js`: canvas-generated albedo + bump (+ roughness) for stucco walls, terracotta barrel tiles, pier planks, asphalt with wear bands, rippled sand, lawn, concrete, palm fronds and night window glow. 512 px on High, 256 px otherwise; generated once and shared.
- `js/shaders.js`: Gerstner-wave ocean with turquoise-to-navy depth colour, breathing shoreline foam, crest foam, fresnel sky reflection and sun/moon glint; sky dome with sun disc + horizon glow, moon, twinkling stars and two drifting cloud layers.
- `js/atmosphere.js`: the clock now runs (a full day is 24 minutes) and blends Morning, Golden Afternoon, Sunset and Coastal Night. T fast-forwards to the next look. Drives sun/moon light, fog, exposure, ocean colours, streetlights (bulbs + ground light pools + up to 4 real lights), warm windows, glowing signs and the Blueberry's headlights. Time is saved.
- `js/postfx.js`: EffectComposer with UnrealBloom (High), OutputPass and a Vision (gold, desaturated, chromatic aberration) / Sniffer (teal) grade with vignette. Low renders directly with the CSS overlay fallback.
- World: hip terracotta roofs, plinths, framed windows with sills, crosswalks, flower planters, instanced pilings/posts/lamps/stripes/windows/trunks, frond cards that sway, instanced gulls. Collision moved to a spatial grid. Camera no longer passes through buildings (it slides in front of them).
- Fixes: the grass plane covered the ocean near the shore; the start camera was behind a building (start moved to the promenade facing the pier).
- `tools/render`: real headless renders (shaders compiled and drawn). Draw calls at start view: 414 on High (with shadow pass), 175 on Low.

Next: phase 3.

Follow-ups noticed: characters are still primitive blocks (worth a pass in phase 7); all windows light up at night (could vary per window).

### Phase 3: Shawn's Vision + Gus's Super Sniffer (Dec 19, 2026)
Done:
- `js/vision.js`: V as Shawn punches the lens in for a freeze-frame with a gold flash (both skipped with Reduce Motion), then the scene goes gold and desaturated. Holographic memory echoes of Victor, Marina and the getaway dinghy replay 2:10–2:25 PM on a scrubbable timeline (play/pause, tick marks for each key moment). Six micro-clues glint only in Vision; a short tap or click on one inspects it and snaps a Polaroid straight from the WebGL canvas.
- `js/sniffer.js`: V as Gus shows drifting ribbon trails for sandalwood cologne, marine diesel, burnt espresso and sea salt. Each has a colour and a text label in the scent chip, so it isn't colour-only. Walking to the end of a trail logs it.
- `js/notebook.js` (R): the Memory Log became the Case Notebook with Photos, a Timeline that fills in as you scrub past moments, and Gus's notes. Gus's lab insight on a clue now only appears when Gus is the one who inspects it.
- Clues found with E are photographed automatically. Notebook, micro-clues and followed trails are saved per episode.
- Data for all of this is in `js/caseData.js` (TIMELINE, TIMELINE_EVENTS, ECHOES, ECHO_BOAT, MICRO_CLUES, SCENTS, SCENT_TRAILS).
- Smoke test `scenarios/vision.mjs`: 14 checks (tap a micro-clue, Polaroid, scrub to 2:16, sniffer chip, trail end, notebook, save).

Next (phase 4): drag-and-drop corkboard that shows these Polaroids with SVG red string, interrogations with Present Evidence from the notebook, and the reveal with S+ to C rank (micro-clues, trails and timeline count toward thoroughness).

### Phase 4: Corkboard, interrogations, reveal (Dec 19, 2026)
Done:
- `js/corkboard.js` (B): a pannable, zoomable 1000×640 cork board. Every piece of evidence is a Polaroid card (clues, micro-clues, followed scent trails, timeline moments). Drag a card onto another, or tap one then another, to tie red string (SVG). A correct pair pins a theory card; a wrong pair shakes. Card layout is saved per episode. Fit / zoom buttons for the phone.
- Deductions: the 3 core ones plus 3 bonus theories that need Vision and Sniffer finds (alibi hole, cold espresso, sandalwood trail).
- `js/interrogation.js`: walk up to Victor, Marina or Sal and press E. Close two-shot over your shoulder with a letterbox. Question moves to the next statement, Press pushes for detail and shows tells (eyes darting, arms tensing, sweat), Present Evidence opens your notebook cards. The right card on a lie catches it; the wrong one is a strike (3 and they clam up). Gus can cut in once.
- Reveal: staged on the S.B.P.D. front steps with four camera cuts (wide, Vick, Shawn's psychic pose, Victor). The station officers now stand out front instead of behind the building.
- Rank S+ / S / A / B / C from thoroughness 40%, interrogation 30%, reveal 20%, pineapples 10%, with a bar breakdown on the results screen.
- Music stings for tension, lie caught, deduction and reveal.
- Smoke test `scenarios/cases.mjs`: 17 checks (drag/tap connect, wrong pair, bonus theory, interrogation catch/strike/exit, reveal cinematic, rank math S+ and C).

Next (phase 5): districts and interiors. The reveal moves into the S.B.P.D. bullpen and interrogations into the interrogation room once those exist.

Follow-ups noticed: the S.B.P.D. front apron is grass (phase 5 gives it a plaza and steps); the reveal's last choice step re-uses the Shawn close-up.

### Phase 5: Districts and interiors (Dec 19, 2026)
Done:
- `js/districts.js`: West Beach (lifeguard tower, volleyball court, fire ring), the Marina (walkable main dock, gangway and three finger slips over the water, four bobbing boats, a boulder breakwater, harbor office), the Lighthouse overlook hill east of town (smooth hill you can walk up, stone steps, lighthouse with a lantern that glows and a soft sweeping beam after dusk, overlook railing, benches, telescope), six State Street storefronts with awnings and signs, and the S.B.P.D. plaza with a waving flag. World bounds grew to x −96 … 100. Long signs now shrink to fit.
- `world.heightAt(x, z)` gives the ground height (wharf and dock planks, the hill); characters, partner and the Blueberry use it.
- `js/interiors.js`: the Psych office (desks, couch, a case-board wall that opens the corkboard, a 15-spot pineapple shelf that fills as you find them, fan, blinds), the S.B.P.D. bullpen (desks, Chief Vick's glass office, evidence lockers, and an interrogation room with a one-way mirror) and the Harbor Breeze Cafe (counter, espresso machine with steam, menu board, barista, tables). Each is its own scene with its own lights, so the ocean and sky cost nothing indoors (about 100–200 draw calls inside vs 230–520 outside).
- Doors: press E at the Psych, S.B.P.D. or cafe door; the screen fades, the pair step inside, and E at the door leads back out. Indoors the camera stays inside the room with a wider lens; Vision and Sniffer stay outside.
- The officers now work inside the bullpen. The reveal plays there with four camera cuts, and Victor is walked in for it.
- Interrogation room: E at the table lets you bring in Victor, Marina or Sal; they go back to where you found them after.
- Smoke test `scenarios/districts.mjs`: 24 checks (dock walkable, hill height, doors in and out, walls, case board, shelf, interrogation room borrow and return, reveal inside).

Next (phase 6): episodes 02 and 03, the filing-cabinet episode select, 15 pineapples across episodes for the shelf, Blueberry challenges and smoothie deliveries from the cafe, banter.

Follow-ups noticed: draw calls outdoors rose about 25% with the new districts (many one-off props); worth instancing more of them in phase 8. Suspects stand during interrogations (no sitting pose yet).

### Phase 6: Episodes, pineapple shelf, Blueberry challenges, banter (Dec 19, 2026)
Done:
- Case files: `js/caseData.js` became `js/episodes/ep1.js`, joined by two new original cases:
  - **02 Murder at the Santa Barbara Surf Classic**: the head judge collapses at the West Beach tower after a sponsor smoothie. Suspects Brooke Danvers (sponsor), Kai Makoa (champion), Rex Tolliver (surf shop). Starts at 8 AM.
  - **03 The Ghost of Stearns Lighthouse**: a green “ghost” on the overlook and a museum lens that turns out to be a replica. Suspects Mortimer Quill (curator), Delia Fenn (ghost tours), Hank Okafor (groundskeeper). Starts at night.
  - Each has 6 clues, 6 micro-clues, 3 deductions + 3 bonus theories, 4 scent trails, an 8-moment timeline with holographic echoes, 3 interrogations and a 3-step reveal.
- Filing cabinet on the title screen: three drawers with each case’s status (new, clues found, solved with rank). Picking another case remembers it and reloads into that case file (`?ep=ep2` also works). Each case saves separately, including its time of day and rank.
- Pineapples: 5 per case, 15 total. Finds are kept across cases and fill the Psych office shelf.
- Officer and suspect lines, intros, Chief Vick’s brief and the victory text come from each episode file with `{cast}` tokens.
- `js/challenges.js`: three checkpoint time trials started by driving through a gold ring, and smoothie deliveries from the cafe counter (six drop-offs, timed by distance). Top 5 times per challenge on this device; Best Times in the pause menu.
- `js/banter.js`: short partner lines when you reach a district or room for the first time, drive fast, it gets dark, or you stand still.
- Episode-aware props: cup, lantern and clipboard clue models; clue props, pineapples, echoes and scent ribbons follow the ground (hill, docks).
- Smoke tests: `scenarios/episodes.mjs` runs for episodes 02 and 03 (27 checks each: case file loads, cabinet, start point, suspects, interrogation, shelf keeps other cases’ pineapples, delivery, time trial), and `scenarios/episode-data.mjs` checks every id each case references (also run for episode 01).

Next (phase 7): Blueberry driving feel (suspension, skids, drift smoke, lights, horn, radio) and city life.

Follow-ups noticed: switching cases reloads the page (simple and reliable, about a second); episode 03’s “ghost” is only described, not shown as a sheet on the railing.

### Phase 7: Blueberry handling, radio, city life (Dec 19, 2026)
Done:
- `js/vehicle.js`: the car now keeps a velocity and loses sideways grip on the handbrake, so it slides into a drift and straightens out when you let go; harder braking when you push against the direction of travel. Spring suspension pitches under acceleration and braking, rolls in corners and bounces lightly at speed (off with Reduce Motion). Skid marks (a recycled pool: 320/180/70 by quality), drift smoke from both rear wheels, tyre squeal, reverse lights; brake lights now follow real braking.
- `js/radio.js`: Q (📻 on touch, D-pad left on a gamepad) cycles 88.5 Surf Rock, 96.7 Sunset Synth, 101.3 Harbor Jazz and off, all generated live and filtered like a car speaker. The background score steps aside while the radio plays; leaving the car turns it off.
- `js/citylife.js`: 4–12 pedestrians (by quality) walking the sidewalks, the promenade and the beach who step around you and jump aside for the Blueberry; 1–2 joggers; 1–2 patrol cruisers lapping Cabrillo, State and the cross streets with alternating red/blue lightbars (1.3 flashes a second per colour, slower with Reduce Motion) that brake for you.
- Smoke test `scenarios/driving.mjs` (11 checks: throttle, pitch, drift slide, skid marks, reverse, radio cycle and off, pedestrian sidestep, cruiser braking). Tests can pin a 60 Hz step (`state.fixedDt`, debug only).

Next (phase 8): adaptive music, surface footsteps and ambience, final audit and the release zip.

Follow-ups noticed: patrol cruisers drive through the straight-line traffic cars (they don't see each other); pedestrians walk through A-frame signs.

### Phase 8: Adaptive audio, readability, release (Dec 19, 2026)
Done:
- `js/music.js`: one original 104 bpm tune split into seven stems (bass, keys, drums, pad, whistled lead, tension, bells). The game picks a mood each frame (title, explore, cruise, focus for Vision/Sniffer/board/notebook, interrogation, reveal) and the stems crossfade over about a second. Night softens the drums and darkens the tone. The score steps aside while the radio plays.
- `js/ambience.js`: surf that swells as you near the water, gulls by day near the beach and pier, crickets inland at night, a quiet room tone indoors.
- `js/audio.js`: footsteps by surface (wood planks and docks, sand, grass on the hill, concrete and tile), a 4-gear engine model with a throttle-opened filter, tyre squeal. The old single-loop score was removed.
- Readability: dialogue, reveal and interrogation text at 16 px; no caption under 11 px.
- Phone performance: crowd, cruisers and district props cast shadows only on High. Start-view draw calls (including the shadow pass): Low 243, Medium 466 (was 620 before this pass), High 656.
- Baseline: 0 FAIL; the colour-literal warning (3D scene art) recorded as an accepted exception with its reason. Accessibility list in `GAME_BASELINE.md` updated.
- Smoke test `scenarios/audio.mjs` (7 checks: moods, every stem and surface, engine gears, ambience, radio ducking) against a Web Audio stub.
- Release zip of the site (index.html, styles.css, js/, .nojekyll, README, CREDITS) built from this branch.

Still needs Caleb’s iPhone: fps on Medium with city life, audio unlock and levels on the speaker, touch feel for drifting and the corkboard, safe areas, the title-screen cabinet on a short landscape screen.

Possible follow-ups: instance more of the one-off district props (draw calls), sitting poses for interrogations, show episode 03's ghost sheet on the railing, patrol cruisers aware of traffic, a real colour-token pass if this ever ships beyond a fan build.
