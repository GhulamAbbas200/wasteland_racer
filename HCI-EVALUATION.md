# Wasteland Racer — HCI Evaluation & Usability Testing Kit

> Use this checklist and test script directly in your Human-Computer Interaction course report and live demo.

---

## 1. Heuristic Mapping Table (Section 12 Screenshot Checklist)

Capture one screenshot for each row below to document **Nielsen's 10 Heuristics**, **Shneiderman's 8 Golden Rules**, and **Norman's Design Principles**:

| # | Implemented Feature | Where in App | Nielsen | Shneiderman | Norman | Screenshot Taken? |
|---|---|---|---|---|---|---|
| 1 | HUD: Lap, Timer, Live Rank (`1st / 3` or `1st / 2`), Nitro Gauge, 2D Minimap | `HUD.jsx`, `Minimap.jsx` | Visibility of system status | Offer informative feedback | Visibility | [ ] |
| 2 | V8 engine synth, countdown beeps, nitro jet FX, drift dust/sparks, `DRIFT +NITRO` pill | `sound.js`, `CarModel.jsx`, `HUD.jsx` | Visibility of system status | Offer informative feedback | Feedback | [ ] |
| 3 | Shared wasteland palette (`#2B2724`, `#8B3A1E`, `#C2955D`, `#38BDF8`) & uniform buttons | `styles.js` across all screens | Consistency & standards | Strive for consistency | Consistency | [ ] |
| 4 | Pause (`Esc`/`P`), Quick Restart (`R`), Mute (`M`), Reset Settings (with confirmation) | `Pause.jsx`, `Help.jsx`, `store.js` | User control & freedom | Permit easy reversal of actions | — | [ ] |
| 5 | Validated Driver Name (1–16 chars), 4-char Room Code validation, inline **Confirm Quit** & **Confirm Reset** | `Menu.jsx`, `Lobby.jsx`, `Pause.jsx`, `Help.jsx` | Error prevention | Prevent errors | Constraints | [ ] |
| 6 | `"Room is full"`, `"Room not found"`, `"Opponent left"`, 4s server timeout message, offline Solo fallback | `Lobby.jsx`, `App.jsx`, `socket.js` | Help users recognize, diagnose & recover from errors | — | Feedback | [ ] |
| 7 | Always-visible compact controls strip on HUD + nitro 25% threshold marker | `HUD.jsx` | Recognition rather than recall | Reduce short-term memory load | Visibility | [ ] |
| 8 | Dual `WASD` + `Arrow Keys` support out of the box + skippable How-to-Play modal | `Car.jsx`, `Help.jsx` | Flexibility & efficiency of use | Universal usability | — | [ ] |
| 9 | Natural steering (`A`/Left turns left, `D`/Right turns right) + top-down Minimap + `Q` Look Back | `Car.jsx`, `Camera.jsx`, `Minimap.jsx` | Match between system & real world | Support internal locus of control | Mapping | [ ] |
| 10 | Distinct primary/secondary buttons, one-click **"Copy Invite Link"** (`Copied Invite Link!` state) | `Menu.jsx`, `Lobby.jsx` | Match between system & real world | Offer informative feedback | Affordances & Signifiers | [ ] |
| 11 | Clean corner-anchored HUD keeping center viewport unobstructed | `HUD.jsx` | Aesthetic & minimalist design | — | — | [ ] |
| 12 | Accessible How-to-Play overlay from Menu & Pause | `Help.jsx` | Help and documentation | — | — | [ ] |
| 13 | Podium Standings (`1st / 2nd / 3rd`), Final Time, `NEW PERSONAL BEST!` badge, Rematch | `Results.jsx` | — | Design dialogs to yield closure | — | [ ] |

---

## 2. Five-Classmate Usability Test Protocol

Run with **5 classmates** on standard laptops (ideally on the university Wi-Fi network). Do **not** guide them unless they are completely stuck; record think-aloud observations.

### Tasks
1. **Task 1 (Solo Race vs. Ghosts):** Enter your name, start a **Race vs. Ghosts** on `WASTELAND-1`, drift or collect blue nitro canisters to boost with `Shift`, pause and resume once, and finish 2 laps.
2. **Task 2 (1v1 Invite Link):** Player A creates a **1v1 Online Multiplayer** room, copies the invite link, and sends it to Player B. Player B opens the link, joins the room, and both complete a 2-lap race.

### Metrics Log
| Participant | Task 1 Completed? | Task 1 Errors | Task 2 Join Time (s) | Task 2 Completed? | Avg FPS (approx.) | SUS Score (0–100) | Top Observation / Pain Point |
|---|---|---|---|---|---|---|---|
| P1 | | | | | | | |
| P2 | | | | | | | |
| P3 | | | | | | | |
| P4 | | | | | | | |
| P5 | | | | | | | |

---

## 3. System Usability Scale (SUS) Questionnaire (1 = Strongly Disagree … 5 = Strongly Agree)

1. I think that I would like to use this game frequently. `[ 1  2  3  4  5 ]`
2. I found the interface unnecessarily complex. `[ 1  2  3  4  5 ]`
3. I thought the game was easy to use. `[ 1  2  3  4  5 ]`
4. I think that I would need the support of a technical person to play this game. `[ 1  2  3  4  5 ]`
5. I found the various functions (menus, HUD, 1v1 lobby) were well integrated. `[ 1  2  3  4  5 ]`
6. I thought there was too much inconsistency in the interface. `[ 1  2  3  4  5 ]`
7. I would imagine that most people would learn to play this game very quickly. `[ 1  2  3  4  5 ]`
8. I found the controls/interface very cumbersome to use. `[ 1  2  3  4  5 ]`
9. I felt very confident using the game. `[ 1  2  3  4  5 ]`
10. I needed to learn a lot of things before I could get going with this game. `[ 1  2  3  4  5 ]`

**SUS Scoring Formula:**
- For odd items (1, 3, 5, 7, 9): score contribution = `rating - 1`
- For even items (2, 4, 6, 8, 10): score contribution = `5 - rating`
- Total SUS score = `(sum of all 10 contributions) × 2.5` (range `0–100`; **≥ 68** is above average, **≥ 80** is excellent).

---

## 4. Known Limitations (Include in Report)
1. **Client-trusted positions:** Car positions and finish times are computed on each client and relayed at ~20 Hz by the Node/Socket.IO server; server-side anti-cheat physics verification is intentionally out of scope for this HCI project.
2. **Free-tier server cold start:** Render's free Web Service spins down after ~15 minutes of inactivity (~30–60 s wake-up); mitigated by warming `GET /health` before the live demo and showing a clear `Server: Connecting / Offline` indicator.
3. **Network fallback:** If campus Wi-Fi blocks WebSockets, Socket.IO automatically falls back to HTTP long-polling, and **Race vs. Ghosts** + **Time Trial (PB)** remain 100% playable offline.
