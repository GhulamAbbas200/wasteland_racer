# Wasteland Racer

A browser-based 3D desert circuit racing game built with **React**, **Three.js (React Three Fiber)**, and **Node.js / Socket.IO** for a **Human-Computer Interaction (HCI)** course project.

Inspired by the smooth atmosphere of *slowroads.io* and classic arcade GP racers, Wasteland Racer pairs competitive closed-loop desert circuits with offline ghost rivals, personal-best time trials, and real-time 1v1 multiplayer via invite links.

---

## Features

- **Seeded GP-Style Closed Circuits:**
  - Three signature circuits — **`WASTELAND-1`** (Interlagos-inspired), **`REDLINE-GP`** (Le Mans-inspired), and **`SWITCHBACK`** (technical infield switchback) — plus deterministic procedural circuits for any custom or random seed.
  - Configurable **1, 2, 3, or 5 Laps** across all modes.
- **Arcade Baja Buggy Handling & Nitro Loop:**
  - Frame-rate independent physics with a progressive torque curve, lift-off turn-in, and off-road sand slowdown.
  - **Drift → Nitro:** Hold `Space` while steering through corners to power-slide and charge Nitro (`+18% / sec`), or drive through glowing blue Nitro canisters on the road, then hold `Shift` (at `>= 25%`) to ignite twin jet flames and burst up to `281 km/h`.
  - Angle-smoothed chase camera with speed/nitro pull-back, dynamic FOV, **`Q` Look-Back**, and a zero-overhead **2D SVG minimap**.
- **Offline Modes (Zero Server Dependency):**
  - **Race vs. Ghosts:** Compete against **Rustjaw** (slower) and **The Widow** (faster) with live `1st / 3` placement and podium standings.
  - **Time Trial (PB):** Set Personal Best times per `(circuit, laps)` and race against your own saved **Personal Best ghost**.
  - Dev-only `?record=true` URL flag allows exporting recorded 20 Hz ghost runs as JSON.
- **Real-Time 1v1 Online Multiplayer:**
  - Create a room, share a one-click **`?room=XXXX`** invite link, and race head-to-head with ~20 Hz Socket.IO state interpolation, side-by-side starting grid, synced countdown, and live standings.
  - Clear error handling for full/invalid rooms, non-stopping 1v1 pause warning, and mid-race opponent disconnects.
- **Procedural Web Audio:**
  - Real-time V8 engine synthesizer with a virtual 5-speed gearbox, drift slide noise, nitro whoosh, and race cues — zero external audio files and instant `M` mute.

---

## Controls

| Key | Action |
|---|---|
| `W` / `↑` | Accelerate |
| `S` / `↓` | Brake / Reverse |
| `A` / `D` or `←` / `→` | Steer Left / Right |
| `Space` + Steer | Drift corners to charge Nitro |
| `Shift` | Activate Nitro Boost (requires `>= 25%`) |
| `Q` | Hold to Look Back |
| `Esc` / `P` | Pause / Resume |
| `M` | Mute / Unmute Audio |
| `R` | Quick Restart (Solo) |

---

## Tech Stack

- **Frontend (`client/`):** Vite 8, React 19, Three.js, `@react-three/fiber`, `@react-three/drei`, Zustand, `socket.io-client`, Web Audio API
- **Backend (`server/`):** Node.js, Express, Socket.IO, CORS
- **Hosting:** Vercel (`client/`) + Render (`server/`, health endpoint at `/health`)

---

## Project Structure

```text
├── client/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── ghosts/              # Static offline ghost JSONs (rustjaw.json, widow.json)
│   └── src/
│       ├── audio/sound.js       # Procedural Web Audio V8 synth & SFX
│       ├── game/
│       │   ├── Car.jsx          # Driving physics, drift->nitro, laps, 20 Hz sync
│       │   ├── CarModel.jsx     # Low-poly Baja dune buggy + animated nitro/drift FX
│       │   ├── Camera.jsx       # Angle-smoothed chase cam + Q look-back
│       │   ├── Road.jsx         # Closed-loop tarmac, shoulders, Start/Finish tower
│       │   ├── Terrain.jsx      # Seeded desert canyon heightfield & sun
│       │   ├── Scenery.jsx      # Instanced sandstone boulders, buttes, poles, scrub
│       │   ├── Obstacles.jsx    # Animated nitro canisters
│       │   ├── Ghost.jsx        # Translucent 20 Hz ghost opponent replay
│       │   ├── RemoteCar.jsx    # Interpolated 1v1 opponent car
│       │   ├── trackMath.js     # Seeded RNG, GP spline circuits, progress projection
│       │   └── ghostMath.js     # Ghost interpolation & procedural fallback
│       ├── net/socket.js        # Socket.IO client & room helpers
│       ├── state/store.js       # Zustand state machine & localStorage persistence
│       └── ui/                  # Menu, Lobby, HUD, Minimap, Pause, Results, Help
├── server/
│   ├── index.js                 # Express + /health + Socket.IO entrypoint
│   └── rooms.js                 # 1v1 room creation, join cap, relay & standings
├── DEPLOY.md                    # Render + Vercel deployment guide
└── HCI-EVALUATION.md            # Heuristic checklist, usability protocol & SUS sheet
```

---

## Running Locally

Requires **Node.js 18+**.

```powershell
# Terminal 1 — Start the Node + Socket.IO server (port 3001)
cd server
npm install
npm run dev
```

```powershell
# Terminal 2 — Start the Vite React client (port 5173)
cd client
npm install
npm run dev
```

Open `http://localhost:5173/`. To test 1v1 locally, open a second browser tab and paste the `?room=XXXX` invite link from the Lobby.

---

## Deployment & HCI Documentation

- **Deployment Guide:** See [DEPLOY.md](./DEPLOY.md) for Render (`server/`) + Vercel (`client/`) setup and demo-day `/health` warm-up tips.
- **HCI Evaluation Kit:** See [HCI-EVALUATION.md](./HCI-EVALUATION.md) for the Nielsen / Shneiderman / Norman heuristic mapping table, 5-classmate usability test script, 10-question SUS scoring sheet, and known limitations (client-trusted positions and free-tier server cold start).
