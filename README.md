# 🍍 Psych: Santa Barbara — 3D Detective Adventure

A full-featured, stylized 3D open-world browser detective game inspired by *Psych*, built with **Three.js** and vanilla ES Modules so it deploys directly to **GitHub Pages** with zero build step.

*(Fan-made interactive project; not affiliated with or endorsed by the rights holders.)*

## ✨ What's Included

- **Explorable 3D Santa Barbara Waterfront**: Animated shimmering ocean waves, sandy beach with umbrellas and surfboards, Stearns Wharf pier with pilings, lamps, bait shack, ice cream kiosk, and bobbing sailboats, the **Psych Office**, **S.B.P.D. Headquarters** with patrol cruisers, **Harbor Breeze Cafe**, swaying curved palm trees, drifting clouds, circling seagulls, Santa Ynez mountain silhouettes, ambient traffic & strolling pedestrians, plus a live **Time of Day** toggle (Afternoon / Golden Sunset / Twilight).
- **Playable Shawn & Gus + Partner AI**: Switch seamlessly between **Shawn Spencer** and **Burton "Gus" Guster** (`TAB`). Your inactive partner follows you around town and rides shotgun in the Blueberry!
- **Unique Partner Abilities (`V`)**:
  - **Shawn's 3D Hyper-Observant Vision**: Shifts the 3D scene into a stylized focus mode with pulsing golden beacons on micro-clues and unlocks the **Memory Reconstruction Archive (`R`)**.
  - **Gus's Super Sniffer & Research Mode**: Reveals glowing 3D scent trails (sandalwood cologne, wet velvet, diesel residue) and unlocks unique pharmaceutical/financial clue insights.
- **Districts and interiors**: Stearns Wharf, the Marina with walkable docks and moored boats, West Beach with a lifeguard tower, State Street shops, a Lighthouse overlook hill with a sweeping beam at night, the S.B.P.D. plaza. Walk up to a door and press `E` to step inside the **Psych office** (case board wall, pineapple shelf), the **S.B.P.D. bullpen** (Chief Vick's office, interrogation room) or the **Harbor Breeze Cafe**.
- **Three cases in a filing cabinet** (title screen): *01 The Wharf of Wall Street*, *02 Murder at the Santa Barbara Surf Classic* (morning, West Beach and the Marina), *03 The Ghost of Stearns Lighthouse* (night, the lighthouse hill). Each case saves separately; 5 golden pineapples per case fill the 15-spot shelf in the Psych office.
- **Blueberry challenges**: drive through a gold ring for a checkpoint time trial (Cabrillo Cruise, Lighthouse Dash, Marina Sprint), or take a smoothie delivery from the Harbor Breeze counter before it melts. Best times live in the pause menu.
- **Drivable Blueberry (2002 Toyota Echo)**: grip-based handling that slides when you pull the handbrake (`SPACE`), spring suspension that dips and leans, skid marks and drift smoke, brake and reverse lights, automatic dusk headlights, horn (`H`) and a three-station procedural radio (`Q`).
- **A living town**: pedestrians who step out of your way, joggers on the promenade, S.B.P.D. patrol cruisers with lightbars that brake for you, gulls, sailboats and traffic.
- **Complete Playable Episode — *The Wharf of Wall Street***:
  - 6 physical 3D clues across Stearns Wharf, Harbor Breeze Cafe, and S.B.P.D.
  - Drag-and-drop **Evidence Corkboard (`B`)**: Polaroids of every clue, micro-clue, scent trail and timeline moment; drag one onto another (or tap two) to tie red string. 3 core deductions plus 3 bonus theories.
  - **Interrogations** of Victor, Marina and Sal (walk up and press `E`): Question, Press, or Present Evidence from your notebook to catch a lie. Watch the nervous tells. Three wrong presents and they clam up.
  - Theatrical **Psychic Reveal** on the S.B.P.D. steps with camera cuts, then a rank from **S+ to C** (thoroughness, interrogations, reveal, pineapples).
  - **5 Hidden Golden Pineapples** tucked around Santa Barbara to discover.
- **Procedural Web Audio Engine**: Toggleable coastal detective soundtrack + custom synthesized SFX (footsteps, engine purr, horn, vision flash chime, clue stinger, pineapple fanfare) with zero external audio files.
- **Live Radar Mini-Map & Full GPS Map (`M`)**, **Mouse Orbit/Zoom Camera**, **Auto-Save (`localStorage`)**, and **Mobile Touch Controls**.

## 🚀 Deploy to GitHub Pages

The repo is already set up: **Settings → Pages → Deploy from a branch → `main` / root**. Every merge to `main` goes live in about a minute. All paths are relative and there is no build step, so it also works from any static host or a subfolder.

## 💻 Run Locally

ES modules need HTTP, not `file://`:

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. To try it on your phone, use `http://<your-laptop-ip>:8000` on the same Wi-Fi.

## ✅ Tests (dev only)

```bash
cd tools/smoke && npm install && npm test
```

A headless check (jsdom + stubbed WebGL) that loads every module, starts a case, drives the menus, pause, gamepad and save migration, and fails on any console error. It doesn't render pixels; look at the game on a real device for visuals.

## 🎮 Controls

| Control | Action |
|---|---|
| `W A S D` / Arrow Keys | Move on foot / Drive the Blueberry |
| Mouse Drag + Scroll | Orbit & zoom camera |
| `E` | Interact (inspect clues, talk, grab pineapples, enter/exit Blueberry) |
| `V` | Shawn's Vision (memory echoes + 2:10–2:25 timeline; click or tap a glint to snap a Polaroid) / Gus's Super Sniffer (follow scent ribbons) |
| `TAB` | Switch between Shawn & Gus |
| `B` | Open Evidence Corkboard |
| `R` | Case Notebook: Polaroids, reconstructed timeline, Gus's notes |
| `M` | Expand City GPS Map |
| `T` | Skip ahead to the next time of day (Morning / Golden Afternoon / Sunset / Coastal Night). The clock also moves on its own: a full day takes 24 minutes |
| `H` / `SPACE` / `Q` | Horn / handbrake drift / next radio station (while driving) |
| `P` / `ESC` | Pause menu (Esc closes an open overlay first) |
| Gamepad | Left stick move · right stick camera · A interact · X ability · Y switch · RB board · LB memory · RT/LT gas/brake · B handbrake · D-pad up horn · D-pad left radio · Start pause |
| Touch | Left-thumb joystick · drag the scene to look · E interact · ◉ ability · ⇄ switch · 📋 board · 📸 memory (horn and handbrake appear while driving) |

## ⚙️ Settings

Graphics quality (Low / Medium / High; phones start on Medium), music and SFX volume, mute, reduce motion, haptics, camera sensitivity and invert Y. Settings are kept separately from case progress.

## 🗺️ Roadmap

The 8-pillar upgrade is tracked in [`docs/ROADMAP.md`](docs/ROADMAP.md). Developer notes are in [`CLAUDE.md`](CLAUDE.md); credits in [`CREDITS.md`](CREDITS.md).
