# Wasteland Racer: detailed spec

## 1. Instructions for the agent
- I want to learn. Work one small step at a time and let me try before showing a solution.
- Use concrete examples and short working snippets, not finished files.
- Give direct, honest feedback. Say when an idea is too ambitious.
- Finish and test each milestone before starting the next.
- Items marked "proposed" can be changed.

## 2. Project
A browser racing game for my Human-Computer Interaction course.
Setting is post-apocalyptic, inspired by the Mad Max world, with original names, vehicles and music.
Feel: like slowroads.io (smooth driving, long views, soft atmosphere), but **competitive**, on a **finite track**.

## 3. Requirements
| ID | Requirement |
|---|---|
| R1 | Three.js, React and Node |
| R2 | Player plus at least 2 ghost opponents |
| R3 | Real-time 1v1 between two students in a live class demo |
| R4 | Deployed online; one player invites the other by link (like deadshot.io) |
| R5 | Nielsen, Shneiderman and Norman principles where appropriate |

## 4. Scope
In: one seeded road of about 2 km, arcade driving, obstacles, water as boost, timer, results screen.
Out: endless mode, open world, combat, customisation, realistic vehicle physics, complex AI.

## 5. Stack (proposed)
- Client: Vite, React, React Three Fiber, drei, zustand
- Server: Node, Express, Socket.IO
- Physics: none at first; rapier only if collisions need it
- Hosting: Render or Railway (check free-tier sleep limits)

```
client/src/
  game/    Car, Road, Terrain, Ghost, Camera
  ui/      Menu, Lobby, HUD, Pause, Results, Help
  state/   store.js
  net/     socket.js
server/
  index.js, rooms.js, ghosts/
```

## 6. Game states
`menu -> lobby (1v1 only) -> countdown -> playing <-> paused -> results -> menu`
In 1v1, pausing opens a menu but does not stop the race. Tell the player this on screen.

## 7. Driving
- State: `x, z, heading, speed`
- W/S changes speed, A/D changes heading, friction slows the car
- Multiply all movement by `delta` so speed doesn't depend on frame rate
- Keep per-frame values in refs, not React state
- Camera follows behind the car with smoothing

## 8. World generation
- A seeded random function drives the road curve and terrain noise, so the same seed gives the same track
- High detail only near the road; coarse terrain far away
- Reuse geometry and avoid creating objects inside the frame loop
- Track: salt flat, scrapyard, red canyon, water tower finish

## 9. Ghosts
- Record `{ t, x, z, heading }` about 20 times a second; interpolate on playback
- Two ghosts: Rustjaw (slower) and the Widow (faster)
- A ghost is valid only for the seed and handling values it was recorded with, so record final ghosts after both are fixed
- Ghosts are semi-transparent and have no collision

## 10. Multiplayer
| Event | Direction | Purpose |
|---|---|---|
| `room:create` | client to server | returns a room code |
| `room:join` | client to server | join with code, max 2 |
| `room:error` | server to client | full or not found |
| `race:start` | server to clients | seed and countdown |
| `car:state` | both ways | position and heading, ~20 Hz |
| `race:finish` | client to server | finish time |
| `opponent:left` | server to client | disconnect notice |

- Invite link: `?room=K7QF`
- Interpolate the opponent's car between updates
- Positions are client-trusted: record cheating as a known limitation

## 11. Graphics
| Effect | Decision |
|---|---|
| Procedural noise, distance fog | Add |
| Soft directional shadow near the car | Add |
| ACES tone mapping | Keep (R3F default) |
| Fresnel rim light, emissive bloom | Later |
| Normal and roughness maps | Later |
| Ambient occlusion | Skip; dark patch under the car |
| Subsurface scattering, caustics, planar reflection, volumetric fog | Skip |

Palette: sand `#C2955D`, rust `#8B3A1E`, sky `#9DB7B5`, charcoal `#2B2724`, plus bright blue for water.

## 12. HCI mapping
| Feature | Nielsen | Shneiderman | Norman |
|---|---|---|---|
| HUD: time, position, water | System status | Informative feedback | Visibility |
| Sound and visual cues | System status | Informative feedback | Feedback |
| Same buttons, keys, colours | Consistency | Consistency | Consistency |
| Pause, restart, quit, reset settings | User control | Easy reversal | |
| Validated name, confirm quit | Error prevention | Prevent errors | Constraints |
| "Room full", "Opponent left", retry | Error recovery | | Feedback |
| Controls shown on screen | Recognition over recall | Reduce memory load | Visibility |
| Remappable keys, skippable tutorial | Flexibility | Universal usability | |
| Left key steers left | Real-world match | User in control | Mapping |
| Pressable buttons, "Copy invite link" | Real-world match | Informative feedback | Affordances, signifiers |
| Clean HUD | Minimalist design | | |
| How-to-play screen | Help and documentation | | |
| Results screen | | Closure | |

## 13. Milestones
| # | Build | Done when |
|---|---|---|
| 1 | Box on flat plane | Drives and turns the same at any frame rate |
| 2 | Curved seeded road | Same seed gives the same road |
| 3 | Game states, timer, HUD | A full solo race can be finished and restarted |
| 4 | Deploy early | Works from a public link |
| 5 | Online 1v1 | Two devices complete a race |
| 6 | Ghosts | Two recorded ghosts replay correctly |
| 7 | Terrain, fog, colour | Still smooth on the demo laptops |
| 8 | HCI polish | Every row in section 12 has a screenshot |

## 14. Testing
- Performance target (proposed): 60 fps on a normal laptop, never below 30
- Test on two devices on the university network
- Usability test (proposed): 5 classmates; record completion, errors, time to join a room, and a short SUS questionnaire
- Demo fallback: solo race with ghosts if the network fails

## 15. References
- https://web.dev/case-studies/slow-roads
- https://www.kenney.nl/assets/car-kit (CC0)
- https://opengameart.org/content/low-poly-desert-assets (CC0)
- https://opengameart.org/content/lowpoly-cars (CC0)

## 16. Status and unknowns
No code shared yet. Next task: milestone 1, the `useFrame` movement code.
Unknown: deadline, solo or group, instructor's specific requirements.
