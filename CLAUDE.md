# Psych: Santa Barbara — developer guide

Fan-made 3D detective game. Three.js r160 from a pinned CDN, vanilla ES modules, **no build step**. Deployed by GitHub Pages from `main` at the repo root.

## Rules for every change
- Keep it zero-build: plain `.js` modules, relative `./` paths only (Pages serves from `/PsychFrancisco/`), pinned CDN versions (`three@0.160.0`). No bundlers, no npm deps in the game itself.
- Import `three` and `three/addons/...` by bare name; the import map in `index.html` pins them. If you edit the import map, update its `sha256-` hash in the CSP meta.
- Work lands as one PR per phase (see `docs/ROADMAP.md`). Never push to `main`.
- Before opening or updating a PR: `cd tools/smoke && npm install && npm test` must print all PASS, and every module must pass `node --check`.
- Update `docs/ROADMAP.md` (what was done, what's next) and `GAME_BASELINE.md` (audit counts) in the same PR.
- Character and place names come from `js/cast.js`. Don't hard-code a cast name in UI code.
- Show names are kept on purpose (Caleb, Dec 19 2026). This is a personal fan game: it stays out of the CLAWGames App Store build and is never monetised. Use original art and code only; no show logos, footage, music or photos.
- Any text from data that joins an HTML string goes through `esc()` (main.js) or `textContent`.

## Layout
| Path | What it is |
|---|---|
| `index.html` | All HUD/overlay markup, CSP meta, viewport (`viewport-fit=cover`) |
| `styles.css` | All styles. Foundation block at the end: safe areas, menus, touch layout, reduce motion |
| `js/main.js` | Game state, gameplay loop, dialogue, board, reveal, camera (being split up phase by phase) |
| `js/engine.js` | Renderer creation + WebGL fallback, quality presets, context loss, crash banner, visibility pause |
| `js/settings.js` | Settings store (`psych_sb_settings_v1`) and `QUALITY` presets (high / medium / low) |
| `js/save.js` | Versioned save (`psych_sb_save_v3`), per-episode records, v2 migration |
| `js/input.js` | Keyboard + touch joystick/buttons + Gamepad API, as named actions and `move`/`look`/`throttle` |
| `js/menus.js` | Pause menu and Settings panel |
| `js/cast.js` | Names, roles, portrait letters, `{token}` text templating |
| `js/world.js` | Santa Barbara scene build, instancing, grid collision (`isBlocked`), ground height (`heightAt`), camera occluders, night lighting hook, per-frame world animation |
| `js/districts.js` | Phase 5 districts: West Beach, Marina docks + slips, Lighthouse hill (`hillHeight`), State St storefronts, S.B.P.D. plaza |
| `js/interiors.js` | Interior rooms (own scenes): Psych office, S.B.P.D. bullpen + interrogation room, Harbor Breeze Cafe; door triggers |
| `js/textures.js` | Procedural canvas textures (stucco, terracotta, planks, asphalt, sand, grass, concrete, fronds, window glow) |
| `js/shaders.js` | GLSL: Gerstner ocean, sky dome (sun, moon, stars, clouds), Vision/Sniffer screen grade |
| `js/atmosphere.js` | Real-time clock blending Morning / Golden Afternoon / Sunset / Coastal Night |
| `js/postfx.js` | EffectComposer chain (bloom on High) + grade pass; off on Low |
| `js/vision.js` | Shawn's Vision: freeze-frame, hologram echoes, 2:10–2:25 timeline scrubber, tap-to-inspect micro-clues, Polaroid capture |
| `js/sniffer.js` | Gus's Super Sniffer: ribbon scent trails, scent chip, trail-followed detection |
| `js/notebook.js` | Case Notebook overlay (R): Photos, Timeline, Gus's notes; save/load |
| `js/corkboard.js` | Drag-and-drop corkboard (B): pan/zoom, Polaroid cards, SVG red string, theory cards, layout save |
| `js/interrogation.js` | Interrogation two-shot: Question / Press / Present Evidence, nervous tells, strikes, Gus cut-in |
| `js/characters.js` | Procedural characters and the Blueberry |
| `js/episodes/` | Case files: `index.js` (registry, which case is selected), `ep1.js` Wharf of Wall Street, `ep2.js` Surf Classic, `ep3.js` Lighthouse Ghost. Each exports the same data contract (META, NPCS, CLUES, DEDUCTIONS, PINEAPPLES, timeline, echoes, micro-clues, scents, interrogations, reveal). main.js loads the chosen one with `await import()` |
| `js/challenges.js` | Blueberry time trials (drive through a gold ring) and smoothie deliveries (cafe counter); local best times |
| `js/vehicle.js` | Blueberry handling (velocity + grip, so the handbrake slides), spring suspension, skid-mark pool, drift smoke, reverse lights |
| `js/radio.js` | Three procedural radio stations (surf rock, synth, jazz) scheduled on the audio clock |
| `js/citylife.js` | Pedestrians that sidestep you and the car, promenade joggers, patrol cruisers with lightbars |
| `js/banter.js` | Short partner lines by district, room, speed, night and idling; `{cast}` tokens |
| `js/audio.js` | Web Audio buses (music, SFX), sound effects, surface footsteps (wood, sand, grass, concrete), 4-gear engine |
| `js/music.js` | Adaptive score: 7 stems crossfaded by mood (title, explore, cruise, focus, interrogation, reveal), darker at night, steps aside for the radio |
| `js/ambience.js` | Surf by distance to the water, gulls by day, crickets at night, room tone indoors |
| `js/minimap.js` | Corner radar and full map |
| `tools/smoke/` | Dev-only headless test (jsdom + stubbed WebGL). Not shipped, not loaded by the game |
| `tools/render/` | Dev-only real renders: headless-gl (Mesa, WebGL1) + jsdom, writes PNGs to `qa/shots/` (git-ignored). Linux + `xvfb-run` |

## Input actions
`interact, confirm, ability, switch, board, memory, map, time, horn, radio, pause, back` (events) and `drift, sprint` (held).
Gamepad uses the standard mapping: A interact, B back/handbrake, X ability, Y switch, LB memory, RB board, LT/RT brake/gas, View map, Start pause, L3 sprint, R3 or D-pad right time, D-pad up horn, D-pad left radio.

## Verify
```bash
for f in js/*.js; do node --check "$f"; done
cd tools/smoke && npm install && npm test
python3 -m http.server 8000   # then open http://localhost:8000 (phone: same Wi-Fi, http://<laptop-ip>:8000)
```
The smoke test proves modules load and the loop/menus/input/saves behave.
For pixels: `cd tools/render && npm install && npm run shots` (set `PLAN` / `SETTINGS` env, see `shot.mjs`). It renders the real scene and shaders through WebGL1 in Mesa, so it catches GLSL errors and shows lighting and layout. It does not draw the HTML HUD, and phones run WebGL2, so a final look on an iPhone still matters.
`?debug=1` exposes `window.__psychDebug` (state, camera, atmosphere, renderer) for these tools.

## Adding an episode
1. Copy `js/episodes/ep3.js` to `epN.js` and change every export (keep ids unique across episodes, pineapple ids too).
2. Add new characters to `js/cast.js` and a row to `EPISODES` in `js/episodes/index.js`.
3. Run `tools/smoke` with `URLQ='&ep=epN' SCENARIO=scenarios/episodes.mjs` — `episode-data.mjs` checks every id the case references.
