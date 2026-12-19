# Psych: Santa Barbara — Browser Prototype

A small, playable browser-based concept prototype for a third-person, stylized open-world detective game inspired by the *Psych* premise. This is a fan-made prototype and is not affiliated with or endorsed by the rights holders.

## Run locally

The project uses Three.js as an ES module from jsDelivr, so run it from a local web server (opening `index.html` directly may block module loading).

### Option A — Python

```bash
python -m http.server 8000
```

Then visit <http://localhost:8000>.

### Option B — VS Code

Install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## Upload to GitHub Pages

1. Create a new GitHub repository.
2. Upload the contents of this folder (`index.html`, `styles.css`, `game.js`, `README.md`) to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for the Pages deployment and open the URL GitHub provides.

## Controls

| Key | Action |
|---|---|
| W A S D | Move / drive |
| E | Interact |
| V | Open / close Shawn's vision |
| Tab | Switch Shawn / Gus |
| M | Toggle city map |
| Esc | Close overlays |

## Current prototype features

- Small explorable Santa Barbara-inspired waterfront neighborhood.
- Third-person follow camera and stylized 3D environment.
- Walk around and drive the Blueberry.
- Switch between Shawn and Gus.
- Three discoverable crime-scene clues.
- Unlimited vision / memory-replay interface.
- Objective progression and short dialogue interactions.
- Basic map, HUD, and control guide.

## Prototype limitations / next development pass

- This is a gameplay and visual-direction prototype, not a complete episode or production-ready open world.
- The city is a compact test district; buildings and pedestrians are placeholders.
- The current vision screen is a clue-memory reconstruction UI, not a fully animated cinematic flashback.
- Character-specific abilities, robust collision, mission save/load, voice acting, full evidence-board logic, and richer NPC behavior remain to be implemented.
- The project currently loads Three.js from a CDN, so an internet connection is required. A later build can vendor dependencies for offline use.

## Suggested next milestones

1. Add proper third-person character animation and collision.
2. Add a real camera transition into a replayable flashback scene.
3. Build a drag-and-drop evidence board with deductions and contradictions.
4. Add a complete first episode with branching investigation outcomes.
5. Expand the map with a Psych office interior, police station, shops, and more streets.
