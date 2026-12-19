# Roadmap: the 8-pillar upgrade

Caleb's spec (Dec 19, 2026) is delivered as one PR per phase. Each PR leaves the game playable on GitHub Pages.
Status key: ✅ merged-ready (PR open) · ⏳ next · ○ planned

| # | Phase | Spec pillars | Status |
|---|---|---|---|
| 1 | Foundation: engine module, pause + settings, quality presets, gamepad, touch layout, safe areas, WebGL fallback, crash banner, v3 saves, docs, smoke tests | 8 (partly 1) | ✅ PR open |
| 2 | Visuals: canvas PBR textures, GLSL ocean with foam + depth colour, sky dome with sun/moon/clouds, 4 time-of-day states with smooth transitions + streetlights/windows/headlights, EffectComposer (bloom + vision vignette/chromatic aberration) on the quality toggle, InstancedMesh props, spatial-grid collision | 1 | ⏳ |
| 3 | Shawn's Vision (freeze-frame zoom, desaturate, holographic memory echoes, 2:10–2:25 PM timeline scrubber, raycast micro-clues, Polaroid snapshots) and Gus's Sniffer (3D ribbon scent trails by scent type, Gus-only deductions) | 3 | ○ |
| 4 | Drag-and-drop corkboard with live Polaroids and SVG red string; interrogation two-shot (Question / Press / Present evidence, nervous tells, Gus lines); theatrical reveal with camera cuts and S+ to C rank | 4 | ○ |
| 5 | Districts: Stearns Wharf, Marina + slips, West Beach + lifeguard tower, Harbor Breeze Cafe, State Street, Lighthouse overlook hill, Psych Agency, S.B.P.D. Interiors by door fade: Psych office, S.B.P.D. bullpen + interrogation room, cafe | 2 | ○ |
| 6 | Episodes 02 and 03, filing-cabinet episode select with per-episode saves, 15 golden pineapples + shelf, Blueberry checkpoint runs and smoothie deliveries with local best times, context banter; dialogue moved to `{cast}` templates | 5 | ○ |
| 7 | Blueberry: suspension tilt, skid marks, drift smoke, reverse/brake/headlights, 3-station procedural radio (Q). City AI: pedestrians that sidestep, joggers, gulls, sailboats, patrol cruisers with lightbars | 6 | ○ |
| 8 | Adaptive music stems (explore / cruise / focus / interrogation / reveal), surface footsteps, surf, gulls, engine revs, shutter; final baseline audit; release zip | 7, 8 | ○ |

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

Next (phase 2): visuals. Start with the sky dome + time-of-day blending, then the ocean shader, then canvas textures, then post-processing behind the quality toggle, then instancing + grid collision.

Follow-ups noticed: main.js is still large; it gets split as each phase extracts its system (vision, corkboard, interrogation, vehicle).
