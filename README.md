# Double Axel

A 3D low-poly arcade ice-skating game built with Three.js. Every star you collect spawns a past version of you on the frozen lake, skating the exact line you carved—don't trip over yourself.

![Double Axel title screen at sunrise](screenshots/title.png)

## Screenshots

| Live Gameplay | Aurora Sky & Unlocked Cast |
| :---: | :---: |
| ![Active gameplay with a carved trail and a blue double following](screenshots/gameplay.png) | ![Aurora borealis night sky with all six skaters unlocked](screenshots/aurora.png) |

| Pause & Control Mode Toggle |
| :---: |
| ![Paused menu showing Classic and Drive control options](screenshots/controls.png) |

## Features

- **Time-loop Snake on ice:** Every star adds a blue double that replays your exact path behind you (up to 32 doubles), turning your own lines into obstacles.
- **Ring the bell to smash:** After grabbing 5 stars in a round, a bell appears on the ice. Ring it to freeze your doubles for 6 seconds and skate straight through them for an escalating smash chain.
- **Procedural Web Audio music box:** Every active double adds another note to the looping soundtrack, alongside synthesized skating scrapes, star chimes, bell rings, and smash bursts.
- **5 dynamic sky palettes:** Cycles through sunrise, bright day, golden afternoon, dusk, and an aurora borealis night sky (with glowing green bands and a warm skater light) across rounds and runs.
- **6 unlockable skaters:** Collect stars across runs to unlock new low-poly characters—including a Zamboni-style ice resurfacer—each with a flowing scarf.
- **Relaxed skating:** Choose Relaxed mode to make doubles harmless and remove thin-ice holes, while keeping stars, bells, and unlocks.
- **Choose your rink:** Pick Small, Standard, or Big before a run or from the Pause menu. Resizing during a run keeps your current skate going.
- **Separate bests:** Challenge and Relaxed runs keep their own high scores.
- **Persistent progress:** Challenge and Relaxed best scores, rink size, skate mode, total stars, selected skater, run count, audio mute, and control preference are saved automatically in `localStorage`.
- **Two control schemes:** One-button **Classic** turning or free-form **Drive** controls (keyboard, mouse, or touch), switchable anytime from the Pause menu.

## How to Play

1. **Collect stars** to build a streak multiplier (up to **8×**, worth `10 × streak` points per star).
2. **Avoid your doubles**—they follow your carved blue trail a moment behind you. Skating narrowly past one awards a **Close! +20** bonus.
3. **Ring the bell** once it spawns after 5 stars in a round:
   - Doubles freeze in place for **6 seconds** (each smash adds `+0.5s`, up to 6s).
   - Each smash scores `50 × chain` points.
   - Clearing every double earns a **Clean sweep** bonus of `100 × chain` points and starts the next round.
   - Waiting longer before ringing the bell spawns more doubles, raising the potential payout.
4. **Use your scarf:** Your scarf absorbs one collision with a double or a thin-ice hole and gives brief invincibility. Finish a bell round to earn it back.
5. **Watch for thin ice:** Starting in round 4, cracked ice holes appear on the lake (up to 3 per round).
6. **Stay off the snowbank?** You can't fall off—the snowbank bounces you back onto the ice (or lets you slide along it when driving with keys).
7. **Choose your pace:** Switch between Challenge and Relaxed, and resize the rink from the title screen or Pause menu. In Relaxed mode doubles are harmless and thin-ice holes are removed; stars, bells, and unlock progress still work.

## Controls

Switch between **Classic** and **Drive**, choose **Challenge** or **Relaxed**, and resize the rink anytime from the **Pause** menu (`P` or `Esc`).

| Mode | Action | Input |
| :--- | :--- | :--- |
| **Classic** *(default)* | Switch turn direction | Tap, click, `Space`, `Enter`, or `↑` |
| **Classic** | Carve a tighter turn | Hold click, touch, or `Space` |
| **Classic** | Turn left / right directly | `←` / `A` and `→` / `D` |
| **Drive** | Skate in any direction (8-way) | Hold `WASD` or Arrow keys (let go to glide) |
| **Drive** | Follow cursor or finger | Move mouse or drag on touch screen |
| **Any** | Pause / resume | `P` or `Esc` |
| **Any** | Mute / unmute audio | `M` or speaker button |

## Unlockable Skaters

Stars accumulate across all runs and unlock new skaters automatically:

| Skater | Character | Scarf Color | Stars to Unlock |
| :--- | :--- | :--- | :---: |
| **Axel** | Fox | Red | 0 (Default) |
| **Lutz** | Penguin | Gold | 25 |
| **Salchow** | Polar bear | Teal | 75 |
| **Loop** | Bunny | Purple | 150 |
| **Flip** | Frog | Pink | 300 |
| **The Resurfacer** | Ice resurfacer | Yellow | 600 |

## Run Locally

There is no build step or package install required.

- **Option 1:** Open `index.html` directly in a modern browser.
- **Option 2:** Serve the folder with any static server:
  ```bash
  python3 -m http.server 8000
  ```
  Then visit `http://localhost:8000`.

> **Note:** Three.js (`0.159.0` via jsDelivr) and the `Shrikhand` / `Figtree` fonts (via Google Fonts) are loaded from CDNs, so an internet connection is required when loading the page.

## Project Structure

```text
.
├── index.html      # Page markup, HUD, title screen, pause & game-over sheets
├── styles.css      # Styling, responsive layout, animations, and theme variables
├── game.js         # Three.js world, procedural models, physics, AI, audio, and game loop
├── screenshots/    # Game screenshots used in this README
└── README.md
```

## Tech Stack

- **HTML / CSS / Vanilla JavaScript** — zero frameworks, zero bundler
- **[Three.js](https://threejs.org/) (`0.159.0`)** — procedural low-poly geometry, planar ice reflections, shadows, custom sky/aurora shader, instanced meshes, and particle bursts
- **Web Audio API** — real-time synthesized music box and sound effects
- **Google Fonts** — [Shrikhand](https://fonts.google.com/specimen/Shrikhand) and [Figtree](https://fonts.google.com/specimen/Figtree)
