# Wasteland Racer: Project Status (Built vs. Remaining)

> Last updated: 2026-12-26  
> Related docs: [wasteland-racer-spec.md](./wasteland-racer-spec.md) · [wasteland-racer-plan.md](./wasteland-racer-plan.md)  
> Target deadline: **January 15, 2027** (Solo HCI course project)

---

## 1. What Has Been Built (Milestones 1–8 — All Code Complete)

### Client Setup & Structure (`client/`)
- **`client/package.json`:** React 19, Vite 8, `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `oxlint`.
- **`client/index.html` & `client/src/index.css`:** Full-viewport canvas layout (`100vw × 100vh`, no scrollbars).

### Core Driving & Camera (Milestone 1 — Verified)
- **`client/src/game/Car.jsx`:**
  - Frame-rate independent arcade driving using clamped `delta` (`Math.min(delta, 0.05)`) and exponential drag (`Math.exp(-drag * dt)`).
  - All per-frame state (`x, z, heading, speed, water, boosting, progress, elapsed`) stored in `carRef` so driving causes **zero React re-renders**.
  - Supports both `WASD` and `Arrow` keys, `Shift` for boost, `R` to restart, and clears keys on window `blur`.
- **`client/src/game/Camera.jsx`:**
  - Smooth chase camera (`FollowCamera`) using pre-allocated `THREE.Vector3` scratch vectors.
  - Speed- and boost-scaled FOV (`60°` base up to `78°` while boosting) plus subtle camera shake on obstacle impact.

### Seeded Closed-Loop Track & Progress (Milestone 2 — Updated to Circuit Loop)
- **`client/src/game/trackMath.js`:**
  - Deterministic seeded PRNG (`createRng` with FNV-1a + Mulberry32).
  - `generateTrack(seed)`: builds a guaranteed non-self-intersecting **closed-loop circuit** (`1,000 m` per lap × `2` laps = `2,000 m` total, `y = 0`) using seeded Fourier radial harmonics resampled to uniform `10 m` segments and aligned so the straightest section sits at `(0, 0)` facing `-Z`.
  - `getTrackProgress(...)`: wraps around the closed loop to compute `lapProgress` (`0–1000 m`), `lateralOffset`, and `isOffRoad` (`|lateralOffset| > 9 m`).
- **`client/src/game/Road.jsx`:**
  - Seamless closed-loop track ribbon (`#37322E`), dirt shoulders (`#96683C`), dashed centerline, combined `StartFinishGate` + Water Tower landmark, and seeded `OuterCanyonRocks` outside the `26 m` corridor.
  - Off-road sand slows top speed (`34 m/s` vs `56 m/s`), and outer corridor clamping keeps the car within canyon bounds.

### Water Boost & Lap Counting (Milestone 3 — Updated)
- **`client/src/game/trackMath.js` (`sampleTrackAt`, `generateTrackItems`):**
  - Deterministically spawns glowing water boost pickups around the loop (10 per lap, including a starter canister at `75 m`). All road obstacles have been removed so the track stays clear for circuit racing.
- **`client/src/game/Obstacles.jsx`:**
  - Renders rotating/bobbing bright-blue water canisters with ground beacon rings; toggles collected visibility via `collectedRef` with zero React re-renders.
- **`client/src/game/Car.jsx` & `client/src/App.jsx`:**
  - **Active `Shift` boost:** Collecting water fills the `0–100%` tank (`+28%` per canister). At `>= 25%`, holding `Shift` activates boost (`274 km/h` max speed, cyan rear thruster glow, extra FOV). Water pickups respawn automatically when entering Lap 2.
  - **Checkpoint-gated laps:** Requires passing 25% → 50% → 75% before crossing Start/Finish so reversing across the start line cannot falsely trigger a lap or finish.
  - **Obstacle collisions:** Circle collision pushes the car cleanly outside the obstacle (no soft-locks), scrubs speed, cancels active boost, triggers camera shake, and flashes `OBSTACLE HIT — SPEED LOST!`.
  - **Milestone 3 HUD:** Displays Speed, Lap (`1 / 2`), Progress (`%` and `m`), Time, Surface (`ROAD` / `OFF-ROAD`), Water Boost gauge with `25%` threshold marker, Seed switcher (`Load` / `Random`), and Finish banner.

### Solo Race Loop, UI Screens & Audio (Milestone 4 — Built & Verified)
- **`client/src/state/store.js`:** Zustand state machine (`menu -> countdown -> playing <-> paused -> results -> menu`) with validated driver name, track seed, mute toggle, and per-seed personal best times persisted in `localStorage`.
- **`client/src/audio/sound.js`:** Web Audio API synthesizer (`SoundEngine`) for speed/boost-mapped engine hum, `3-2-1-GO!` countdown tones, water pickup chime, Lap 2 chime, and finish fanfare, with instant Mute (`M`).
- **`client/src/ui/` (`styles.js`, `Menu.jsx`, `HUD.jsx`, `Pause.jsx`, `Results.jsx`, `Help.jsx`):**
  - Consistent wasteland UI theme across all screens.
  - `Menu`: Driver name validation, seed selector + Random button, Personal Best readout, Start Solo Race, How to Play, Audio toggle.
  - `HUD`: Minimalist top-left Lap/Progress/Timer/Surface card, top-right Mute & Pause buttons, bottom-right Speedometer + Water Boost bar, bottom-left controls reminder, and `3-2-1-GO!` overlay.
  - `Pause`: Resume, Restart, Audio toggle, How to Play, and Quit to Menu with inline **Confirm Quit** error-prevention step (plus 1v1 non-stopping banner ready for Milestone 6).
  - `Results`: Final time, `NEW PERSONAL BEST!` badge, Race Again, and Main Menu.
  - `Help`: Accessible controls & rules modal from Menu or Pause.

### Early Public Deployment Scaffold & Socket.IO Foundation (Milestone 5 — Built & Locally Verified)
- **`server/package.json` & `server/index.js`:** Express + Socket.IO server with `GET /health`, configurable `CLIENT_ORIGIN` CORS, WebSocket + HTTP long-polling transports, and `server:hello` connection handshake.
- **`client/src/net/socket.js` & `client/.env.example`:** Singleton `socket.io-client` reading `VITE_SERVER_URL` (default `http://localhost:3001`), synced into Zustand (`serverStatus: 'connecting' | 'online' | 'offline'`) with a live status indicator on `Menu.jsx`.
- **`DEPLOY.md` & `.gitignore`:** Step-by-step Render (server) + Vercel (client) deployment guide and demo-day `/health` warm-up instructions.

### Ghosts & Time Trial Personal Best (Milestone 7 — Built & Verified)
- **`client/src/game/ghostMath.js` & `client/public/ghosts/` (`rustjaw.json`, `widow.json`):**
  - 20 Hz `{ t, x, z, heading, progress }` interpolation (`sampleGhostFrame`) + deterministic fallback (`buildProceduralGhost`) so **Rustjaw** (`58.65 s` on `WASTELAND-1`) and **The Widow** (`45.55 s` on `WASTELAND-1`) race offline on `WASTELAND-1` *and* any random track seed.
- **`client/src/game/Ghost.jsx`:** Semi-transparent `CarModel` (`opacity: 0.48`, zero collision) with animated wheels and floating nameplates (`<Html>`).
- **Two Offline Modes (`Menu.jsx`, `HUD.jsx`, `Results.jsx`, `store.js`, `Car.jsx`):**
  - **Race vs. Ghosts:** Live `1st / 3` HUD rank and podium standings table on `Results.jsx`.
  - **Time Trial (PB):** Pure solo run on any seed that saves and replays your own **Personal Best Ghost** (`localStorage`).
  - **Dev Recorder:** Opening with `?record=true` enables a **Download Ghost JSON** button on `Results.jsx` to replace static ghost files anytime.

### Online 1v1 Multiplayer (Milestone 6 — Built & Integration-Tested)
- **`server/rooms.js` & `server/index.js`:** Full 1v1 room lifecycle (`room:create`, `room:join` with max-2 validation, `room:leave`, `room:error`, `race:requestStart` → `race:start`, 20 Hz `car:state` relay, `race:finish` → sorted `race:standings`, and `opponent:left` on disconnect).
- **`client/src/net/socket.js` & `client/src/state/store.js`:** `?room=CODE` invite link parsing, non-React `remoteCarState` buffer for zero-re-render 20 Hz updates, and room/standings state.
- **`client/src/ui/Lobby.jsx`:** Create/Join room flow, one-click **"Copy Invite Link"** (`?room=XXXX`), player roster (`1 / 2` → `2 / 2`), and Host Start button.
- **`client/src/game/RemoteCar.jsx` & `Car.jsx`:** Side-by-side starting grid (left/right lanes), smooth cobalt-blue opponent interpolation with nitro/drift FX & nameplate, live `1st / 2` HUD rank, non-stopping 1v1 pause with warning banner, mid-race disconnect notice, and live `1v1` Results standings with Rematch.

### Wasteland Visuals, Minimap, Look-Back & HCI Polish (Milestone 8 — Code Complete)
- **`client/src/game/Terrain.jsx` & `App.jsx`:** Procedural flat-shaded desert canyon heightfield (`1600×1600`, `96×96` segments) with sand-to-ochre-to-rust vertex colors, guaranteed flat road corridor, hemisphere sky/ground lighting, and low desert sun disc.
- **`client/src/ui/Minimap.jsx` & `Camera.jsx`:** Lightweight 2D SVG circuit minimap with live player/opponent/ghost dots (zero React re-renders) + Hold **`Q`** Look-Back camera.
- **`client/src/ui/Help.jsx` & `store.js`:** Added **Reset Settings & Saved Best Times** with inline confirmation so every row in Section 12 is implemented.
- **`HCI-EVALUATION.md`:** Complete heuristic screenshot checklist, 5-classmate usability test script, 10-question SUS sheet, and known limitations log.

### Current Verification Status
- `npm run lint` (`oxlint`): verified after Milestone 8 edits.
- `npm run build` (`vite build`): verified after Milestone 8 edits.
- 2-client + 3rd-rejection Socket.IO integration test: **passed**.

---

## 2. Remaining Non-Code Deliverables (Before Jan 15, 2027)
- [ ] Push repo to GitHub and deploy `server/` (Render) + `client/` (Vercel) using [DEPLOY.md](./DEPLOY.md).
- [ ] Test live 1v1 between two laptops on the university Wi-Fi network (and verify `>= 30 fps`).
- [ ] Capture screenshots for all 13 rows in [HCI-EVALUATION.md](./HCI-EVALUATION.md).
- [ ] Run the **5-classmate usability + SUS test** and log any small UX fixes in your report.
