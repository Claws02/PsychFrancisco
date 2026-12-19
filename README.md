# 🍍 Psych: Santa Barbara — 3D Detective Adventure

A full-featured, stylized 3D open-world browser detective game inspired by *Psych*, built with **Three.js** and vanilla ES Modules so it deploys directly to **GitHub Pages** with zero build step.

*(Fan-made interactive project; not affiliated with or endorsed by the rights holders.)*

## ✨ What's Included

- **Explorable 3D Santa Barbara Waterfront**: Animated shimmering ocean waves, sandy beach with umbrellas and surfboards, Stearns Wharf pier with pilings, lamps, bait shack, ice cream kiosk, and bobbing sailboats, the **Psych Office**, **S.B.P.D. Headquarters** with patrol cruisers, **Harbor Breeze Cafe**, swaying curved palm trees, drifting clouds, circling seagulls, Santa Ynez mountain silhouettes, ambient traffic & strolling pedestrians, plus a live **Time of Day** toggle (Afternoon / Golden Sunset / Twilight).
- **Playable Shawn & Gus + Partner AI**: Switch seamlessly between **Shawn Spencer** and **Burton "Gus" Guster** (`TAB`). Your inactive partner follows you around town and rides shotgun in the Blueberry!
- **Unique Partner Abilities (`V`)**:
  - **Shawn's 3D Hyper-Observant Vision**: Shifts the 3D scene into a stylized focus mode with pulsing golden beacons on micro-clues and unlocks the **Memory Reconstruction Archive (`R`)**.
  - **Gus's Super Sniffer & Research Mode**: Reveals glowing 3D scent trails (sandalwood cologne, wet velvet, diesel residue) and unlocks unique pharmaceutical/financial clue insights.
- **Drivable Blueberry (2002 Toyota Echo)**: Arcade driving physics, steering/spinning wheels, brake lights, automatic dusk headlights, handbrake drift (`SPACE`), and horn (`H`).
- **Complete Playable Episode — *The Wharf of Wall Street***:
  - 6 physical 3D clues across Stearns Wharf, Harbor Breeze Cafe, and S.B.P.D.
  - Interactive **Red-String Evidence Corkboard (`B`)** to connect clues into 3 core deductions.
  - Climactic **Psychic Reveal Confrontation** in front of Chief Vick, Detective Lassiter, and Juliet O'Hara with detective grading (`S / A / B`) and Free Roam unlock.
  - **5 Hidden Golden Pineapples** tucked around Santa Barbara to discover.
- **Procedural Web Audio Engine**: Toggleable coastal detective soundtrack + custom synthesized SFX (footsteps, engine purr, horn, vision flash chime, clue stinger, pineapple fanfare) with zero external audio files.
- **Live Radar Mini-Map & Full GPS Map (`M`)**, **Mouse Orbit/Zoom Camera**, **Auto-Save (`localStorage`)**, and **Mobile Touch Controls**.

## 🚀 Deploy to GitHub Pages (2 Minutes)

1. Unzip this archive and upload **all files and folders** (`index.html`, `styles.css`, `.nojekyll`, `README.md`, and the `js/` folder) to the root of a GitHub repository.
2. Go to **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then click **Save**.
5. Wait ~1 minute and open your live GitHub Pages URL!

## 💻 Run Locally

Because the game uses ES modules, serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## 🎮 Controls

| Control | Action |
|---|---|
| `W A S D` / Arrow Keys | Move on foot / Drive the Blueberry |
| Mouse Drag + Scroll | Orbit & zoom camera |
| `E` | Interact (inspect clues, talk, grab pineapples, enter/exit Blueberry) |
| `V` | Toggle Shawn's 3D Vision / Gus's Super Sniffer |
| `TAB` | Switch between Shawn & Gus |
| `B` | Open Evidence Corkboard |
| `R` | Open Memory Reconstruction Archive |
| `M` | Expand City GPS Map |
| `T` | Cycle Time of Day (Afternoon / Sunset / Twilight) |
| `H` / `SPACE` | Honk Blueberry horn / Handbrake drift (while driving) |
| `ESC` | Close overlays |
