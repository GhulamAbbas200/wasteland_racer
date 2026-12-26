# Wasteland Racer: Detailed Implementation Plan

> Companion to [wasteland-racer-spec.md](./wasteland-racer-spec.md).  
> **Working style:** One milestone at a time. You write and test each step first using short examples and guided hints; no milestone starts until the current one passes its checks.

---

## 1. Architecture & Core Design Decisions

These decisions lock down the gaps in the initial spec before coding begins so we don't rework physics, ghosts, or multiplayer later.

### 1.1 Road & Coordinate System (Solves 4 Problems at Once)
Instead of generating an arbitrary road mesh and guessing where the car is, generate an ordered array of **road centerline points** `[(x_0, z_0), (x_1, z_1), ..., (x_n, z_n)]` from the track seed, spaced evenly (e.g., every 10 m for a ~2,000 m track = ~201 points).

- **Flat road (`y = 0`):** Keep the drivable road at `y = 0` so driving physics, ghost playback, and multiplayer sync stay in 2D (`x, z, heading`). Build canyon walls, dunes, and terrain height **only outside the road corridor**.
- **Road mesh:** Extrude left/right vertices from each centerline point using its perpendicular normal.
- **Progress (`s`) & Placement:** Project each car's `(x, z)` onto the nearest road segment to get:
  - `progress` (`0` to `2000` m) → drives the `%` HUD, live 1st/2nd place comparison, and reliable finish-line detection (must cross sequential checkpoints or reach `s >= trackLength` without skipping).
  - `lateralOffset` (`d` meters from center) → if `|d| > roadHalfWidth`, the car is off-road (apply sand drag / lower top speed, or softly clamp at canyon walls).

### 1.2 Driving Model (Arcade, Frame-Rate Independent)
- Store per-frame car state in a `useRef` (never React state): `{ x, z, heading, speed, boostTimer, water }`.
- Clamp `delta` (e.g., `const dt = Math.min(delta, 0.05)`) so tab-switching or a lag spike doesn't teleport the car through walls.
- Support **both `WASD` and `Arrow Keys`** out of the box (plus a toggle or simple presets in Settings if needed).
- Push throttled HUD values (speed, progress, water, timer) to Zustand or DOM refs ~10–15 times/sec instead of 60 times/sec, or update HUD text directly for smooth performance.

### 1.3 Gameplay Mechanics (Must Be Locked Before Ghosts)
*Choose exact tuning during Milestone 3, then freeze handling constants before Milestone 7:*
- **Water as Boost (Locked — Active Boost):**
  - Blue water pickups/pools along the road fill a `water` tank (`0–100%`).
  - Once you have collected enough boost (e.g., `>= 25%` minimum threshold), pressing/holding `Shift` spends water for a speed burst + blue exhaust/FOV kick.
- **Obstacles:**
  - Static scrap/rock hazards placed deterministically from the seed (never blocking 100% of the road width).
  - Collision = simple circle-to-circle distance check (`dist < carRadius + obstacleRadius`) → temporary speed drop + brief camera shake + hit sound. No Rapier physics needed unless you decide otherwise later.

### 1.4 Audio & Feedback
- Use lightweight **Web Audio API** synthesis (no large MP3 downloads needed, zero CORS/loading failures) for:
  - Engine hum (oscillator pitch mapped to `speed`)
  - Countdown beeps (`3 - 2 - 1 - GO!`)
  - Water pickup / boost whoosh & obstacle thud
- Include a persistent **Mute toggle** (`M` key + HUD/Pause button) for classroom demos and Norman's user-control principle.

### 1.5 Updated Folder Layout
```text
wasteland-racer/
├── client/
│   ├── public/
│   │   └── ghosts/              # Static JSON for Rustjaw & The Widow (works offline!)
│   │       ├── rustjaw.json
│   │       └── widow.json
│   └── src/
│       ├── game/
│       │   ├── Car.jsx          # Player mesh + useFrame driving loop
│       │   ├── Road.jsx         # Seeded centerline + road ribbon + finish arch
│       │   ├── Terrain.jsx      # Coarse desert/canyon outside road corridor
│       │   ├── Obstacles.jsx    # Seeded rocks/scrap + water pickups
│       │   ├── Ghost.jsx        # Translucent ghost replay (interpolated)
│       │   ├── RemoteCar.jsx    # 1v1 opponent car (interpolated)
│       │   ├── Camera.jsx       # Smooth follow cam + boost FOV/shake
│       │   └── trackMath.js     # Seeded RNG, centerline generator, progress/offset helpers
│       ├── audio/
│       │   └── sound.js         # Web Audio synth + mute control
│       ├── ui/
│       │   ├── Menu.jsx
│       │   ├── Lobby.jsx
│       │   ├── HUD.jsx
│       │   ├── Pause.jsx
│       │   ├── Results.jsx
│       │   └── Help.jsx
│       ├── state/
│       │   └── store.js         # Zustand: gameState, room, settings, results
│       └── net/
│           └── socket.js        # Socket.IO client + ?room= parsing
└── server/
    ├── index.js                 # Express + /health + Socket.IO server
    └── rooms.js                 # Room creation, 2-player cap, start/finish events
```

---

## 2. Milestone-by-Milestone Build Plan

### Milestone 1 — Box on a Flat Plane (Driving Feel)
- **Goal:** Nail smooth arcade driving independent of frame rate.
- **What you build:**
  - Scaffold `client/` with Vite, React, Three.js, `@react-three/fiber`, `@react-three/drei`, `zustand`.
  - A simple ground plane (with a grid or reference markers so motion is visible) and a player box car.
  - Keyboard input listener (`WASD` + `Arrows`) stored in a ref.
  - `useFrame` loop updating `speed`, `heading`, `x`, `z` using clamped `delta`, with acceleration, braking/reverse, steering (scaled so you turn tighter/only when moving), and friction/drag.
  - Smooth follow camera (`lerp` position and look-at target).
- **Done when:**
  - Driving feels responsive and smooth.
  - Throttling FPS (e.g., Chrome DevTools 30fps vs 60fps/120fps) produces the same travel distance and turn radius.
  - Zero React re-renders occur during driving.

### Milestone 2 — Seeded Curved Road, Off-Road & Progress
- **Goal:** Turn the flat plane into a reproducible ~2 km finite track with progress tracking.
- **What you build:**
  - `trackMath.js`: Deterministic seeded PRNG (e.g., Mulberry32) + centerline generator (~2,000 m winding road with gentle sweeping curves).
  - `Road.jsx`: Ribbon mesh built from the centerline, start line, and a distinct finish structure (water tower silhouette).
  - Segment projection helper `getTrackProgress(x, z)` returning `{ progress, lateralOffset }`.
  - Off-road slowdown when `|lateralOffset| > roadHalfWidth` and soft outer boundary clamp so cars can't drive off the world.
- **Done when:**
  - Entering the same seed always renders the exact same road shape.
  - Driving from start to finish advances progress smoothly from `0%` to `100%` and detects crossing the finish line.
  - Going off-road noticeably slows the car and keeps you inside the canyon corridor.

### Milestone 3 — Water Boost & Obstacles (Lock Handling)
- **Goal:** Add the competitive arcade risk-reward loop and freeze driving parameters.
- **What you build:**
  - Seeded placement of **water pickups/zones** and **obstacles** (rocks/wreckage) along the road using `trackMath.js`.
  - Circle-collision check in `useFrame` (no allocations inside the frame loop).
  - Water boost mechanic (meter fill + boost speed multiplier + visual cue) and obstacle slowdown penalty.
  - **Freeze checkpoint:** Once driving, boost, and obstacle numbers feel good, lock `seed`, `maxSpeed`, `accel`, `turnSpeed`, and boost values so ghosts recorded later stay valid.
- **Done when:**
  - Hitting water measurably helps your lap time; hitting obstacles punishes you without soft-locking the car.
  - You can complete the 2 km track in ~55–75 seconds cleanly.

### Milestone 4 — Solo Race Loop, HUD & Audio
- **Goal:** Complete playable single-player game loop with core HCI feedback.
- **What you build:**
  - Zustand state machine: `menu -> countdown -> playing <-> paused -> results -> menu`.
  - `HUD.jsx`: Elapsed timer, progress bar / distance remaining, speed, water/boost bar, live controls hint, and mute toggle.
  - `Pause.jsx`: Resume, Restart (instant reset), Settings (key scheme / mute), Quit (with confirmation).
  - `Results.jsx`: Final time, best solo time (`localStorage`), Play Again / Main Menu.
  - `sound.js`: Countdown tones, engine hum, boost, collision thud.
- **Done when:**
  - A player can launch from Menu, sit through the 3-2-1 countdown, pause/resume or restart mid-race, finish, and replay with zero page reloads.

### Milestone 5 — Early Public Deployment
- **Goal:** Prove the client-server pipeline works on the internet *before* building full multiplayer.
- **What you build:**
  - Minimal `server/index.js` with Express (`GET /health`) and Socket.IO CORS configured for your client origin.
  - Deploy client (Vercel / Netlify / Render static) and server (Render / Railway).
  - Simple connection status badge in the Menu/Lobby ("Connected" / "Connecting...").
- **Done when:**
  - Opening the public URL on two separate devices (e.g., laptop + phone on cellular or campus Wi-Fi) shows a live Socket.IO connection.
  - You know the cold-start behavior of your host and have a `/health` warm-up step ready for demo day.

### Milestone 6 — Online 1v1 Multiplayer
- **Goal:** Two students race each other in real time via an invite link.
- **What you build:**
  - `server/rooms.js`:
    - `room:create` → generates 4-char uppercase code (e.g., `K7QF`), creates room, joins host.
    - `room:join` → validates room exists and `players.length < 2` (else emits `room:error`).
    - `race:start` → emits shared track seed and triggers synchronized 3-2-1 countdown once both players are ready.
    - `car:state` → relays `{ t, x, z, heading, progress }` at ~20 Hz to the other player.
    - `race:finish` → records finish order/times and broadcasts final standings.
    - `disconnect` → emits `opponent:left` cleanly.
  - `client/src/net/socket.js` + `Lobby.jsx`:
    - Read `?room=CODE` from URL on load to jump straight to join flow.
    - One-click **"Copy invite link"** button with "Copied!" feedback.
    - **Pause behavior in 1v1:** Opening Pause does *not* freeze the race; show a clear warning banner (`"Online race continues while paused"`).
  - `RemoteCar.jsx`: Smoothly interpolate opponent `(x, z, heading)` between ~20 Hz snapshots (lerp/snapshot buffer).
- **Done when:**
  - Student A sends `?room=XXXX` to Student B; both join, race simultaneously, see smooth opponent movement, see 1st/2nd live placement on HUD, and get accurate results.
  - Disconnecting one tab or joining a 3rd player triggers clear, recoverable error messages.

### Milestone 7 — Ghosts (Rustjaw & The Widow)
- **Goal:** Make solo mode competitive and create a rock-solid live demo fallback.
- **What you build:**
  - Dev-only recorder flag (e.g., `?record=true`): captures `{ t, x, z, heading, progress }` every 50 ms (~20 Hz) during a run and downloads a `.json` file on finish.
  - Record two real runs on the locked track:
    - **Rustjaw** (slower baseline run, e.g., cautious driving / missed boosts)
    - **The Widow** (fast competitive run)
  - Save both in `client/public/ghosts/`.
  - `Ghost.jsx`: Semi-transparent cars (distinct rust/charcoal tint + floating nameplate) that interpolate along their JSON timelines with zero collision.
  - Live HUD position (`1st / 3`, `2nd / 3`, `3rd / 3`) comparing player `progress` against both ghosts.
- **Done when:**
  - Solo mode puts the player on the starting grid alongside Rustjaw and The Widow.
  - Both ghosts move smoothly at 60 fps and finish at realistic times even with the server offline.

### Milestone 8 — Wasteland Visuals, HCI Polish & Usability Testing
- **Goal:** Deliver the Mad Max–inspired atmosphere and complete all HCI course requirements.
- **What you build:**
  - **Environment:** Seeded terrain heightfield *outside* the road corridor, distance fog (`#9DB7B5` / warm haze), palette (`#C2955D` sand, `#8B3A1E` rust, `#2B2724` charcoal, bright blue water), low-poly car models (CC0 Kenney/OpenGameArt or clean stylized primitives), soft directional shadow near player car, dark blob shadow under cars.
  - **HCI completeness pass:**
    - `Help.jsx` (skippable / accessible How-to-Play overlay with clear control diagram).
    - Input validation on player name & room code (error prevention).
    - Consistent button hierarchy, color coding, and confirmation modal on Quit.
    - Verify **every row in Section 12** of [wasteland-racer-spec.md](./wasteland-racer-spec.md) and capture screenshots for your report.
  - **Testing:**
    - Verify ≥ 30 fps (target 60 fps) on target demo laptops.
    - Test 1v1 on the university Wi-Fi network between two laptops.
    - Run **5-classmate usability test**: measure task completion rate, errors, time to create & join a room via link, and collect **SUS (System Usability Scale)** scores.

---

## 3. HCI Deliverables Checklist (For Your Course Report)

Keep track of these artifacts as you hit Milestones 4–8:
- [ ] **Heuristic Mapping Table:** Screenshots showing how each UI screen satisfies Nielsen, Shneiderman, and Norman principles (Section 12).
- [ ] **Known Limitations Log:** Explicitly document client-trusted positions (anti-cheat out of scope) and free-tier cold start behavior.
- [ ] **Usability Test Data (n = 5):**
  - Scenario 1: Start a solo race, pause, and complete the race.
  - Scenario 2: Player A creates a room, copies link, Player B joins and finishes 1v1.
  - Metrics: Join time, error count, completion rate, 10-question SUS score, and 2–3 qualitative fixes made from feedback.

---

## 4. Confirmed Decisions & 20-Day Schedule (Deadline: Jan 15, 2027)
1. **Team size (Locked):** Solo project — keep Milestone 8 art lean (primitives/CC0 props, single desert canyon look) so HCI testing and 1v1 demo reliability come first.
2. **Water Boost (Locked):** Active boost — collect enough water along the track, then press `Shift` to trigger boost.
3. **Environment (Verified):** Node `v22.15.0` and npm `11.19.0` ready.
4. **Deadline (Locked):** **January 15, 2027** (20 days from Dec 26, 2026).

### Recommended Pacing (Protects Usability Testing & Buffer)
| Dates | Target | Focus |
|---|---|---|
| **Dec 26 – Dec 28** | Milestones 1 & 2 | Driving loop, follow cam, seeded `y=0` road & progress |
| **Dec 29 – Dec 30** | Milestones 3 & 4 | Water `Shift` boost, obstacles, solo loop, HUD & Web Audio |
| **Dec 31 – Jan 1** | Milestone 5 | Early public deploy (client + Node `/health` + Socket.IO check) |
| **Jan 2 – Jan 4** | Milestone 6 | Online 1v1 rooms, `?room=` invite link, opponent interpolation |
| **Jan 5 – Jan 6** | Milestone 7 | Lock physics/seed, record Rustjaw & The Widow JSON ghosts |
| **Jan 7 – Jan 10** | Milestone 8A | Desert canyon visuals, fog, palette, Help screen, HCI pass |
| **Jan 11 – Jan 13** | Milestone 8B | 5-classmate usability/SUS tests, campus Wi-Fi test, UX fixes |
| **Jan 14 – Jan 15** | Buffer & Demo | Report screenshots, warm-up check, freeze code before demo |

> **Scope rule for 20 days:** Do **not** spend extra days on custom 3D car modeling, extra biomes, or complex key-remapping UI. A playable, bug-free 1v1 + ghost racer with real 5-user SUS data scores much higher in HCI than half-finished graphics.
