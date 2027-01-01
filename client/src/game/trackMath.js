export const LAP_LENGTH = 1400
export const TOTAL_LAPS = 2
export const TRACK_LENGTH = LAP_LENGTH * TOTAL_LAPS
export const SEGMENT_LENGTH = 10
export const ROAD_HALF_WIDTH = 9
export const SHOULDER_HALF_WIDTH = 10.6
export const CORRIDOR_HALF_WIDTH = 24

/**
 * Hash a string or number seed into an unsigned 32-bit integer (FNV-1a).
 */
export function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return (seed >>> 0) || 1
  }
  const str = String(seed ?? 'WASTELAND-1')
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0 || 1
}

/**
 * Mulberry32 deterministic PRNG returning floats in [0, 1).
 */
export function createRng(seed) {
  let a = hashSeed(seed)
  return function nextRandom() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Handcrafted GP-style circuit presets inspired by Interlagos, Le Mans, and
 * technical infield switchbacks (normalized coordinates; scaled to LAP_LENGTH).
 */
export const TRACK_PRESETS = {
  // Interlagos-style: long sweeping main straight, fast outer curve, technical infield S-switchback
  'WASTELAND-1': [
    [0.0, 0.0],
    [0.0, -1.8],
    [0.6, -2.5],
    [1.8, -2.5],
    [2.4, -1.7],
    [2.2, -0.7],
    [1.55, -0.75],
    [1.35, -1.45],
    [0.75, -1.4],
    [0.65, -0.55],
    [1.35, 0.25],
    [1.45, 1.05],
    [0.6, 1.45],
    [-0.25, 1.0],
  ],
  // Le Mans-style: huge nitro back-straight with chicane, sharp hairpin, technical S-section
  'REDLINE-GP': [
    [0.0, 0.0],
    [0.0, -2.2],
    [0.7, -2.9],
    [1.8, -2.8],
    [2.4, -2.1],
    [2.45, -1.1],
    [2.68, -0.45], // fast chicane kink
    [2.42, 0.3],
    [2.4, 1.45],
    [1.75, 2.35], // Mulsanne-style hairpin
    [0.95, 1.85],
    [0.5, 1.0],
    [-0.15, 0.95],
    [-0.4, 0.3],
  ],
  // Technical Infield Circuit (like GP kart track): sweeping outer bend + deep infield switchback
  SWITCHBACK: [
    [0.0, 0.0],
    [0.0, -1.8],
    [0.75, -2.55],
    [2.05, -2.35],
    [2.85, -1.35],
    [2.9, 0.2],
    [2.45, 1.5],
    [1.55, 1.6],
    [1.45, 0.45],
    [1.95, -0.55],
    [1.25, -1.15],
    [0.75, -0.2],
    [0.75, 0.95],
    [0.1, 1.4],
    [-0.35, 0.75],
  ],
  // Hockenheim-inspired GP ring (Ref #1): top straight & tight left hairpin,
  // fast Parabolika sweep to top-right bend, stadium infield tongue & return
  'SCRAPYARD-RING': [
    [0.55, 0.65],
    [1.85, 0.68],
    [2.6, 1.12],
    [2.98, 0.42],
    [3.58, 0.44],
    [3.85, 1.05],
    [4.05, 1.65],
    [3.55, 2.25],
    [2.75, 2.85],
    [1.35, 2.58],
    [1.18, 1.98],
    [2.32, 2.15],
    [2.42, 1.72],
    [1.68, 1.38],
    [0.55, 1.32],
    [0.12, 0.98],
  ],
  // Catalunya-inspired technical GP circuit (Ref #2): long main straight, far-left
  // hairpin, undulating back section, and deep inward stadium hairpin scoop
  'MESA-ESSES': [
    [3.9, 2.25],
    [2.35, 2.25],
    [1.75, 1.95],
    [0.55, 1.92],
    [0.18, 1.58],
    [0.55, 1.25],
    [1.62, 0.88],
    [2.15, 1.08],
    [2.68, 0.58],
    [3.68, 0.58],
    [3.88, 0.92],
    [3.18, 1.26],
    [3.32, 1.66],
    [4.05, 1.38],
    [4.52, 1.88],
  ],
  // Tempelhof-inspired airfield circuit (Ref #3): sweeping outer arc into bottom-left
  // snail hook, 90-degree step, long diagonal to wide carousel & deep infield hairpin
  'AIRFIELD-ZIGZAG': [
    [-0.42, -0.45],
    [-0.92, 0.45],
    [-1.15, 1.45],
    [-0.98, 2.3],
    [-0.35, 2.32],
    [-0.38, 1.68],
    [0.48, 1.88],
    [0.52, 1.28],
    [1.62, 0.45],
    [2.58, -0.22],
    [2.64, -0.82],
    [1.88, -1.18],
    [1.26, -0.95],
    [0.98, -0.18],
    [0.36, 0.56],
    [-0.08, 0.48],
    [-0.04, 0.05],
    [0.55, -0.58],
    [0.58, -1.08],
    [0.06, -1.05],
  ],
  // Roebling-inspired high-speed club circuit (Ref #4): long flat main straight,
  // left sweeper, central omega crest, 5a/5b dip, and tall top-right loop
  'BADLANDS-RUN': [
    [3.2, 2.25],
    [1.7, 2.25],
    [0.45, 2.22],
    [0.02, 1.82],
    [0.2, 1.25],
    [0.82, 1.22],
    [1.55, 1.68],
    [2.32, 0.86],
    [2.95, 1.58],
    [3.42, 1.48],
    [3.22, 0.55],
    [3.58, 0.12],
    [4.05, 0.42],
    [4.26, 1.32],
    [4.15, 2.08],
  ],
}

export const TRACK_CATALOG = [
  { id: 'WASTELAND-1', tag: 'Interlagos Sweep' },
  { id: 'REDLINE-GP', tag: 'Long Back-Straight' },
  { id: 'SWITCHBACK', tag: 'Technical Infield' },
  { id: 'SCRAPYARD-RING', tag: 'Stadium Hairpin Ring' },
  { id: 'MESA-ESSES', tag: 'Flowing Esses & Scoop' },
  { id: 'AIRFIELD-ZIGZAG', tag: 'Diagonal Hairpin Run' },
  { id: 'BADLANDS-RUN', tag: 'High-Speed Crest Loop' },
]

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t
  const t3 = t2 * t
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  )
}

function sampleClosedSpline(controlPts, denseCount = 1200) {
  const n = controlPts.length
  const dense = []
  let rawPerimeter = 0

  for (let i = 0; i < denseCount; i++) {
    const u = (i / denseCount) * n
    const seg = Math.floor(u) % n
    const t = u - Math.floor(u)

    const p0 = controlPts[(seg - 1 + n) % n]
    const p1 = controlPts[seg]
    const p2 = controlPts[(seg + 1) % n]
    const p3 = controlPts[(seg + 2) % n]

    const x = catmullRom(p0[0], p1[0], p2[0], p3[0], t)
    const z = catmullRom(p0[1], p1[1], p2[1], p3[1], t)
    if (i > 0) {
      rawPerimeter += Math.hypot(x - dense[i - 1].x, z - dense[i - 1].z)
    }
    dense.push({ x, z, dist: rawPerimeter })
  }
  rawPerimeter += Math.hypot(
    dense[0].x - dense[denseCount - 1].x,
    dense[0].z - dense[denseCount - 1].z,
  )

  return { dense, rawPerimeter }
}

function buildProceduralCircuitControls(seed) {
  const rng = createRng(seed)
  // 14 angular control points around an elongated GP footprint with deep inward chicanes/hairpins
  const n = 14
  const aspectX = 1.25 + rng() * 0.4
  const aspectZ = 0.85 + rng() * 0.3
  const pts = []

  // Pick 2 distinct non-adjacent inward hairpin/switchback zones
  const pinchA = 2 + Math.floor(rng() * 3)
  const pinchB = (pinchA + 5 + Math.floor(rng() * 3)) % n

  for (let i = 0; i < n; i++) {
    const theta = (i / n) * Math.PI * 2 + (rng() - 0.5) * 0.14
    let r = 1.0 + (rng() - 0.5) * 0.28

    // Carve dramatic concave GP infield bends without pinching the 18m road
    if (i === pinchA || i === pinchB) {
      r = 0.5 + rng() * 0.14
    } else if (i === (pinchA + 1) % n || i === (pinchB + 1) % n) {
      r = 1.16 + rng() * 0.16
    }

    pts.push([Math.cos(theta) * r * aspectX, Math.sin(theta) * r * aspectZ])
  }

  return pts
}

/**
 * Generates a closed-loop GP-style racing circuit (y = 0) with real straights,
 * hairpins, chicanes, and infield switchbacks.
 * Uses handcrafted presets for WASTELAND-1 / REDLINE-GP / SWITCHBACK and a
 * concave GP spline generator for any custom/random seed.
 */
export function generateTrack(seed = 'WASTELAND-1', laps = TOTAL_LAPS) {
  const cleanLaps = Math.max(
    1,
    Math.min(10, Math.round(Number(laps) || TOTAL_LAPS)),
  )
  const key = String(seed).trim().toUpperCase()
  const controlPts =
    TRACK_PRESETS[key] || buildProceduralCircuitControls(key || 'WASTELAND-1')

  const segmentCount = Math.round(LAP_LENGTH / SEGMENT_LENGTH)
  const { dense, rawPerimeter } = sampleClosedSpline(controlPts, 1400)
  const denseCount = dense.length

  // Uniformly scale so the closed circuit has exact circumference = LAP_LENGTH
  const scale = LAP_LENGTH / rawPerimeter
  const cumDist = new Float64Array(denseCount + 1)
  for (let i = 0; i < denseCount; i++) {
    dense[i].x *= scale
    dense[i].z *= scale
    cumDist[i] = dense[i].dist * scale
  }
  cumDist[denseCount] = LAP_LENGTH

  // Resample to `segmentCount` evenly spaced 10 m points
  const rawPts = []
  let cursor = 0
  for (let i = 0; i < segmentCount; i++) {
    const targetS = i * SEGMENT_LENGTH
    while (cursor < denseCount - 1 && cumDist[cursor + 1] < targetS) {
      cursor += 1
    }
    const nextIdx = (cursor + 1) % denseCount
    const d0 = cumDist[cursor]
    const d1 = cumDist[cursor + 1]
    const t = d1 > d0 ? (targetS - d0) / (d1 - d0) : 0
    rawPts.push({
      x: dense[cursor].x + (dense[nextIdx].x - dense[cursor].x) * t,
      z: dense[cursor].z + (dense[nextIdx].z - dense[cursor].z) * t,
    })
  }

  // Pick the straightest section (lowest curvature across ±3 segments) as Start/Finish
  let bestStartIdx = 0
  let lowestCurvature = Infinity
  for (let i = 0; i < segmentCount; i++) {
    let totalTurn = 0
    for (let k = -2; k <= 2; k++) {
      const prev = rawPts[(i + k - 1 + segmentCount) % segmentCount]
      const curr = rawPts[(i + k + segmentCount) % segmentCount]
      const next = rawPts[(i + k + 1 + segmentCount) % segmentCount]
      const v1x = curr.x - prev.x
      const v1z = curr.z - prev.z
      const v2x = next.x - curr.x
      const v2z = next.z - curr.z
      const dot =
        (v1x * v2x + v1z * v2z) /
        ((Math.hypot(v1x, v1z) || 1) * (Math.hypot(v2x, v2z) || 1))
      totalTurn += Math.acos(Math.max(-1, Math.min(1, dot)))
    }
    if (totalTurn < lowestCurvature) {
      lowestCurvature = totalTurn
      bestStartIdx = i
    }
  }

  // Re-index so bestStartIdx is 0, translate to (0, 0), and rotate to face -Z
  const origin = rawPts[bestStartIdx]
  const nextPt = rawPts[(bestStartIdx + 1) % segmentCount]
  const startDx = nextPt.x - origin.x
  const startDz = nextPt.z - origin.z
  const startYaw = Math.atan2(-startDx, -startDz)
  const cosR = Math.cos(-startYaw)
  const sinR = Math.sin(-startYaw)

  const aligned = []
  let sumX = 0
  let sumZ = 0
  for (let i = 0; i < segmentCount; i++) {
    const src = rawPts[(bestStartIdx + i) % segmentCount]
    const dx = src.x - origin.x
    const dz = src.z - origin.z
    const rx = dx * cosR + dz * sinR
    const rz = -dx * sinR + dz * cosR
    aligned.push({ x: rx, z: rz })
    sumX += rx
    sumZ += rz
  }

  // Build final centerline points with central-difference tangents & right-hand normals
  const points = []
  for (let i = 0; i < segmentCount; i++) {
    const prev = aligned[(i - 1 + segmentCount) % segmentCount]
    const curr = aligned[i]
    const next = aligned[(i + 1) % segmentCount]
    const dx = next.x - prev.x
    const dz = next.z - prev.z
    const len = Math.hypot(dx, dz) || 1
    const tx = dx / len
    const tz = dz / len
    const nx = -tz
    const nz = tx
    const yaw = Math.atan2(-tx, -tz)

    points.push({
      x: curr.x,
      z: curr.z,
      s: i * SEGMENT_LENGTH,
      yaw,
      tx,
      tz,
      nx,
      nz,
    })
  }

  // Precompute closed-loop segments
  const segments = []
  for (let i = 0; i < segmentCount; i++) {
    const a = points[i]
    const b = points[(i + 1) % segmentCount]
    const abx = b.x - a.x
    const abz = b.z - a.z
    const lenSq = abx * abx + abz * abz || 1
    const len = Math.sqrt(lenSq)
    const tx = abx / len
    const tz = abz / len
    segments.push({
      ax: a.x,
      az: a.z,
      as: a.s,
      abx,
      abz,
      lenSq,
      segLen: SEGMENT_LENGTH,
      tx,
      tz,
      nx: -tz,
      nz: tx,
    })
  }

  return {
    seed: String(seed),
    isLoop: true,
    lapLength: LAP_LENGTH,
    totalLaps: cleanLaps,
    length: LAP_LENGTH * cleanLaps,
    centerX: sumX / segmentCount,
    centerZ: sumZ / segmentCount,
    points,
    segments,
    start: points[0],
    finish: points[0],
  }
}

function findClosestLoopSegment(segments, x, z, hintIdx, halfWindow) {
  const segCount = segments.length
  const fullScan = halfWindow >= segCount / 2
  const startOffset = fullScan ? 0 : -halfWindow
  const endOffset = fullScan ? segCount - 1 : halfWindow

  let bestIdx = 0
  let bestDistSq = Infinity
  let bestT = 0
  let bestCx = 0
  let bestCz = 0

  for (let offset = startOffset; offset <= endOffset; offset++) {
    const i = fullScan
      ? offset
      : ((hintIdx + offset) % segCount + segCount) % segCount
    const seg = segments[i]
    const apx = x - seg.ax
    const apz = z - seg.az
    let t = (apx * seg.abx + apz * seg.abz) / seg.lenSq
    if (t < 0) t = 0
    else if (t > 1) t = 1

    const cx = seg.ax + t * seg.abx
    const cz = seg.az + t * seg.abz
    const dx = x - cx
    const dz = z - cz
    const distSq = dx * dx + dz * dz

    if (distSq < bestDistSq) {
      bestDistSq = distSq
      bestIdx = i
      bestT = t
      bestCx = cx
      bestCz = cz
    }
  }

  return { bestIdx, bestDistSq, bestT, bestCx, bestCz }
}

/**
 * Projects (x, z) onto the closed-loop track centerline.
 * Uses a wrapped local window around hintIndex first, falling back to full scan if needed.
 */
export function getTrackProgress(track, x, z, hintIndex = 0, out = {}) {
  const { segments, lapLength } = track
  const segCount = segments.length
  const clampedHint = ((hintIndex % segCount) + segCount) % segCount

  let match = findClosestLoopSegment(segments, x, z, clampedHint, 12)
  if (match.bestDistSq > 36 * 36) {
    match = findClosestLoopSegment(segments, x, z, 0, segCount)
  }

  const seg = segments[match.bestIdx]
  const lapProgress = (seg.as + match.bestT * seg.segLen) % lapLength
  const lateralOffset = (x - match.bestCx) * seg.nx + (z - match.bestCz) * seg.nz

  out.segIndex = match.bestIdx
  out.lapProgress = lapProgress
  out.progress = lapProgress
  out.lateralOffset = lateralOffset
  out.closestX = match.bestCx
  out.closestZ = match.bestCz
  out.normalX = seg.nx
  out.normalZ = seg.nz
  out.tangentX = seg.tx
  out.tangentZ = seg.tz
  out.isOffRoad = Math.abs(lateralOffset) > ROAD_HALF_WIDTH
  return out
}

/**
 * Samples interpolated road position and frame at lap distance `s` (0..lapLength).
 */
export function sampleTrackAt(track, s) {
  const { points, lapLength } = track
  const count = points.length
  const wrapped = ((s % lapLength) + lapLength) % lapLength
  const exactIdx = wrapped / SEGMENT_LENGTH
  const idx = Math.floor(exactIdx) % count
  const nextIdx = (idx + 1) % count
  const t = exactIdx - Math.floor(exactIdx)
  const a = points[idx]
  const b = points[nextIdx]

  const nx = a.nx + (b.nx - a.nx) * t
  const nz = a.nz + (b.nz - a.nz) * t
  const nLen = Math.hypot(nx, nz) || 1

  let dYaw = b.yaw - a.yaw
  while (dYaw > Math.PI) dYaw -= Math.PI * 2
  while (dYaw < -Math.PI) dYaw += Math.PI * 2

  return {
    s: wrapped,
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    yaw: a.yaw + dYaw * t,
    nx: nx / nLen,
    nz: nz / nLen,
  }
}

/**
 * Deterministically places nitro boost pickups around the closed-loop circuit.
 * Road surface is kept clear of obstacles (pure circuit racing + nitro boost lines).
 */
export function generateTrackItems(track) {
  const rng = createRng(`${track.seed}-loop-items`)
  const obstacles = []
  const nitroPickups = []

  const addNitro = (targetS, offset) => {
    const pt = sampleTrackAt(track, targetS)
    const x = pt.x + pt.nx * offset
    const z = pt.z + pt.nz * offset

    nitroPickups.push({
      id: nitroPickups.length,
      s: targetS,
      x,
      z,
      radius: 2.3,
      amount: 28,
    })
    return true
  }

  addNitro(75, 0)

  let ws = 175
  while (ws < track.lapLength - 70) {
    const offset = (rng() * 2 - 1) * 5.2
    addNitro(ws, offset)
    ws += 88 + rng() * 32
  }

  return { obstacles, nitroPickups }
}
