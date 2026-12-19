# Roadmap: the 8-pillar upgrade

Caleb's spec (Dec 19, 2026) is delivered as one PR per phase. Each PR leaves the game playable on GitHub Pages.
Status key: ✅ merged-ready (PR open) · ⏳ next · ○ planned

| # | Phase | Spec pillars | Status |
|---|---|---|---|
| 1 | Foundation: engine module, pause + settings, quality presets, gamepad, touch layout, safe areas, WebGL fallback, crash banner, v3 saves, docs, smoke tests | 8 (partly 1) | ✅ PR #1 |
| 2 | Visuals: canvas PBR textures, GLSL ocean with foam + depth colour, sky dome with sun/moon/clouds, 4 time-of-day states with smooth transitions + streetlights/windows/headlights, EffectComposer (bloom + vision vignette/chromatic aberration) on the quality toggle, InstancedMesh props, spatial-grid collision | 1 | ✅ PR #2 |
| 3 | Shawn's Vision (freeze-frame zoom, desaturate, holographic memory echoes, 2:10–2:25 PM timeline scrubber, raycast micro-clues, Polaroid snapshots) and Gus's Sniffer (3D ribbon scent trails by scent type, Gus-only deductions) | 3 | ⏳ |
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

Next (phase 3): Shawn's Vision freeze-frame + memory echoes + timeline scrubber + Polaroids, and Gus's ribbon scent trails. The grade pass already has `uFlash` ready for the freeze-frame.

Follow-ups noticed: characters are still primitive blocks (worth a pass in phase 7); all windows light up at night (could vary per window).
