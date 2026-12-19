# GAME_BASELINE: Psych: Santa Barbara

Profile: full
Engine/kit: three.js r160 (CDN, no build) · own engine shell (`js/engine.js`), not claw-kit
Audience: general (no data collection, no accounts, no network calls besides the pinned CDN)
Last audit: 2026-12-19, `game_audit.py`: 0 FAIL / 1 WARN (V2 colour tokens, phase 8) / 3 ACCEPTED

## Budgets
- Target: 60 fps on iPhone 15 on Medium in the busiest view (pier at sunset)
- Pixel ratio cap: 2 (High), 1.5 (Medium), 1 (Low)
- Initial payload: game code < 250 KB plus three.js (~670 KB from CDN)
- Particles: short-lived bursts; pooling arrives with phase 2 instancing

## Theme
- Colours still live in `styles.css` `:root` and inline literals; moving to claw-color-system tokens is a phase 8 task (audit V2 WARN).

## Manual checks (record evidence: date + device or screenshot path)
| ID | Result | Evidence / notes |
|---|---|---|
| S4 safe areas | needs iPhone | CSS uses env(safe-area-inset-*) on every HUD edge (phase 1) |
| S8 orientation | needs iPhone | landscape compact rules at max-height 500px |
| S9 <= 2 taps to play | pass | Start Investigation is one tap |
| C2 pause menu order | pass | Resume · Settings · Controls · Restart episode · Quit (smoke: foundation) |
| C5 settings persist | pass | smoke: quality + music volume persist |
| C6 win/fail/restart | partial | win + replay exist; no fail state by design (reveal retries) |
| C9 state x input table | pass | `playable()` gate + back-action ladder in main.js |
| I1 touch + keyboard | pass (code) | plus gamepad; needs iPhone feel check |
| I2 target sizes | pass (code) | thumb buttons 48–72 px, menu rows 48 px |
| V3 flashing <= 3/s | pass | Vision flash is one 0.5 s fade (off with Reduce Motion); patrol lightbars alternate at 1.3 flashes/s per colour (0.6 with Reduce Motion), never full-screen; checked in code Dec 19 2026, needs an iPhone look |
| V5 not color-only | pass | clue/locked states also differ by text |
| V6 text size | partial | menus 14–15 px; some HUD captions are 9–11 px (phase 8) |
| A1 audio on iPhone | needs iPhone | unlocks on Start tap; suspends on pause/background |
| A3 visual cues for critical sounds | pass | toasts accompany clue, pineapple, deduction sounds |
| P5 60 fps on device | needs iPhone | |
| P7 heap flat after 10 min | needs device | |
| X8 leaderboard validation | n/a | local-only best times |
| L1 credits complete | pass | CREDITS.md |

## Accepted exceptions
- accept: C3 - the flagged file is a dev-only test scenario under tools/smoke, never shipped; game storage goes through try/catch in settings.js and save.js
- accept: X3 - every interpolated value in those innerHTML strings passes through esc() (main.js); all text is authored game data, no player or remote text
- accept: X6 - the only http:// string is the SVG xmlns namespace inside the favicon data URI; no network request is made to it

## Accessibility features
- Reduce motion (follows the OS, can be overridden in Settings)
- Separate music and SFX volume, mute
- Camera sensitivity and invert Y
- Keyboard, touch and gamepad play
- Auto-pause when the app is backgrounded
