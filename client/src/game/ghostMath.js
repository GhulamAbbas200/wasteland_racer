import { createRng, sampleTrackAt } from './trackMath.js'

export const GHOST_PROFILES = {
  rustjaw: {
    id: 'rustjaw',
    name: 'Rustjaw',
    bodyColor: '#B45309',
    accentColor: '#451A03',
    cruiseSpeed: 54,
    cornerSpeed: 44,
    boostSpeed: 64,
    laneBias: -2.4,
    weaveAmp: 2.2,
  },
  widow: {
    id: 'widow',
    name: 'The Widow',
    bodyColor: '#6366F1',
    accentColor: '#1E1B4B',
    cruiseSpeed: 64,
    cornerSpeed: 54,
    boostSpeed: 76,
    laneBias: 2.2,
    weaveAmp: 2.6,
  },
}

/**
 * Generates a realistic 20 Hz closed-loop 2-lap ghost recording for any seed.
 * Format matches recorded player JSON: { seed, name, finishTime, frames: [{ t, x, z, heading, progress }] }.
 */
export function buildProceduralGhost(track, profile) {
  const rng = createRng(`${track.seed}-ghost-${profile.id}`)
  const dt = 0.05 // 20 Hz
  const frames = []
  const totalLen = track.length
  const lapLen = track.lapLength
  const phaseOffset = rng() * Math.PI * 2

  let t = 0
  let progress = 0
  let speed = 0

  while (progress < totalLen && t < 180) {
    const pt = sampleTrackAt(track, progress % lapLen)
    const ahead = sampleTrackAt(track, (progress + 35) % lapLen)

    // Estimate upcoming corner sharpness from yaw delta
    let dYaw = ahead.yaw - pt.yaw
    while (dYaw > Math.PI) dYaw -= Math.PI * 2
    while (dYaw < -Math.PI) dYaw += Math.PI * 2
    const cornerSeverity = Math.min(1, Math.abs(dYaw) / 0.55)

    // Subtle straightaway nitro bursts on long low-curvature stretches
    const onStraight = cornerSeverity < 0.22 && progress > 120
    const targetSpeed = onStraight
      ? profile.boostSpeed
      : profile.cruiseSpeed - cornerSeverity * (profile.cruiseSpeed - profile.cornerSpeed)

    // Smooth acceleration / braking toward target cornering speed
    const rate = targetSpeed > speed ? 18 : 26
    speed += Math.sign(targetSpeed - speed) * Math.min(Math.abs(targetSpeed - speed), rate * dt)

    // Smooth racing line lane offset inside tarmac
    const laneOffset =
      profile.laneBias * Math.cos(progress * 0.008 + phaseOffset) +
      Math.sin(progress * 0.017 + phaseOffset) * profile.weaveAmp

    const x = pt.x + pt.nx * laneOffset
    const z = pt.z + pt.nz * laneOffset

    frames.push({
      t: Number(t.toFixed(2)),
      x: Number(x.toFixed(2)),
      z: Number(z.toFixed(2)),
      heading: Number(pt.yaw.toFixed(3)),
      progress: Number(progress.toFixed(1)),
    })

    progress += speed * dt
    t += dt
  }

  // Final finish-line frame
  const endPt = sampleTrackAt(track, 0)
  const finishTime = Number(t.toFixed(2))
  frames.push({
    t: finishTime,
    x: Number((endPt.x + endPt.nx * profile.laneBias).toFixed(2)),
    z: Number((endPt.z + endPt.nz * profile.laneBias).toFixed(2)),
    heading: Number(endPt.yaw.toFixed(3)),
    progress: totalLen,
  })

  return {
    id: profile.id,
    name: profile.name,
    seed: track.seed,
    totalLaps: track.totalLaps,
    bodyColor: profile.bodyColor,
    accentColor: profile.accentColor,
    finishTime,
    frames,
  }
}

/**
 * Interpolates a ghost's { x, z, heading, progress, finished } at elapsed time `t`.
 * Uses a monotonic cursor index `hintIdx` for O(1) lookup per frame without allocations.
 */
export function sampleGhostFrame(frames, elapsed, hintIdx = 0, out = {}) {
  if (!frames || frames.length === 0) {
    out.x = 0
    out.z = 0
    out.heading = 0
    out.progress = 0
    out.finished = false
    out.cursor = 0
    return out
  }

  const lastIdx = frames.length - 1
  if (elapsed <= frames[0].t) {
    const f = frames[0]
    out.x = f.x
    out.z = f.z
    out.heading = f.heading
    out.progress = f.progress
    out.finished = false
    out.cursor = 0
    return out
  }

  if (elapsed >= frames[lastIdx].t) {
    const f = frames[lastIdx]
    out.x = f.x
    out.z = f.z
    out.heading = f.heading
    out.progress = f.progress
    out.finished = true
    out.cursor = lastIdx
    return out
  }

  let i = Math.max(0, Math.min(lastIdx - 1, hintIdx))
  while (i > 0 && frames[i].t > elapsed) i -= 1
  while (i < lastIdx - 1 && frames[i + 1].t < elapsed) i += 1

  const a = frames[i]
  const b = frames[i + 1]
  const span = b.t - a.t
  const alpha = span > 0 ? (elapsed - a.t) / span : 0

  let dHeading = b.heading - a.heading
  while (dHeading > Math.PI) dHeading -= Math.PI * 2
  while (dHeading < -Math.PI) dHeading += Math.PI * 2

  out.x = a.x + (b.x - a.x) * alpha
  out.z = a.z + (b.z - a.z) * alpha
  out.heading = a.heading + dHeading * alpha
  out.progress = a.progress + (b.progress - a.progress) * alpha
  out.finished = false
  out.cursor = i
  return out
}

async function tryFetchStaticGhost(url, expectedSeed, expectedLaps, profile) {
  try {
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    const dataLaps = data?.totalLaps ?? 2
    if (
      data &&
      data.seed === expectedSeed &&
      dataLaps === expectedLaps &&
      Array.isArray(data.frames) &&
      data.frames.length > 2
    ) {
      return {
        id: profile.id,
        name: data.name || profile.name,
        seed: data.seed,
        totalLaps: dataLaps,
        bodyColor: profile.bodyColor,
        accentColor: profile.accentColor,
        finishTime: data.finishTime ?? data.frames[data.frames.length - 1].t,
        frames: data.frames,
      }
    }
  } catch {
    // Fall back silently to procedural ghost
  }
  return null
}

/**
 * Loads active ghost racers for the selected solo mode, track seed, and lap count.
 * - 'ghosts': Rustjaw + The Widow (static JSON when seed & laps match, else procedural)
 * - 'timetrial': Player's saved Personal Best ghost for this seed & lap count (if any)
 */
export async function loadGhostsForTrack(track, soloMode, pbGhost) {
  if (soloMode === 'timetrial') {
    const pbLaps = pbGhost?.totalLaps ?? 2
    if (
      pbGhost &&
      pbGhost.seed === track.seed &&
      pbLaps === track.totalLaps &&
      pbGhost.frames?.length > 2
    ) {
      return [
        {
          id: 'personal-best',
          name: 'Personal Best',
          seed: pbGhost.seed,
          totalLaps: pbLaps,
          bodyColor: '#38BDF8',
          accentColor: '#0C4A6E',
          finishTime: pbGhost.finishTime,
          frames: pbGhost.frames,
        },
      ]
    }
    return []
  }

  const [staticRustjaw, staticWidow] = await Promise.all([
    tryFetchStaticGhost(
      '/ghosts/rustjaw.json',
      track.seed,
      track.totalLaps,
      GHOST_PROFILES.rustjaw,
    ),
    tryFetchStaticGhost(
      '/ghosts/widow.json',
      track.seed,
      track.totalLaps,
      GHOST_PROFILES.widow,
    ),
  ])

  return [
    staticRustjaw || buildProceduralGhost(track, GHOST_PROFILES.rustjaw),
    staticWidow || buildProceduralGhost(track, GHOST_PROFILES.widow),
  ]
}
