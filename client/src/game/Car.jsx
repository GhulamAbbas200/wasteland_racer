import { useCallback, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sound } from '../audio/sound'
import { emitCarState, emitRaceFinish } from '../net/socket'
import { useGameStore } from '../state/store'
import CarModel from './CarModel'
import { resetTouchInput, touchInput } from './touchInput'
import { CORRIDOR_HALF_WIDTH, getTrackProgress } from './trackMath'

const MAX_SPEED = 66 // ~209 km/h on tarmac
const BOOST_MAX_SPEED = 88 // ~281 km/h under Shift nitro boost
const OFFROAD_MAX_SPEED = 34 // ~122 km/h on desert sand
const OFFROAD_BOOST_MAX_SPEED = 48
const MAX_REVERSE = -15

const BASE_ACCEL = 22 // Strong launch, tapers smoothly via torque curve (~4.5s to top speed)
const BOOST_ACCEL = 40
const BRAKE_DECEL = 42
const REVERSE_ACCEL = 15
const ROLL_DRAG = 3.2 // Gentle rolling resistance for smooth slowroads-style coasting
const AIR_DRAG = 0.0022 // Quadratic aero drag at high speed
const OFFROAD_ROLL_DRAG = 14
const SPEED_BLEED = 2.6

const TURN_RATE = 8  // max low/mid-speed turn rate (rad/s)
const STEER_IN_RATE = 16 // how fast steering ramps up when pressing A/D (higher = snappier)
const STEER_RETURN_RATE = 4 // how fast steering returns to center when A/D are released
const STEER_FULL_SPEED = 13 // at this speed and higher, steering naturally becomes tighter
const WHEEL_RADIUS = 0.36

const CAR_HALF_WIDTH = 1.2
const CAR_HIT_RADIUS = 1.25

const BOOST_MIN_NITRO = 25
const BOOST_DRAIN_PER_SEC = 32

const DRIFT_MIN_SPEED = 20 // ~72 km/h minimum speed to hold a drift
const DRIFT_GRIP_BONUS = 1.4 // 40% sharper cornering while drifting
const DRIFT_DRAG = 5.5 // mild speed scrub during a power-slide
const DRIFT_NITRO_PER_SEC = 18 // +18% nitro per second while actively drifting
const DRIFT_VISUAL_ANGLE = 0.34 // ~19.5° visual tail-out slide angle

const KEY_MAP = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ShiftLeft: 'boost',
  ShiftRight: 'boost',
  Space: 'drift',
}

function isTypingInInput(target) {
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

/**
 * Arcade player vehicle with progressive torque curve, quadratic aero coasting,
 * ramped speed-sensitive steering, and animated suspension/wheels.
 */
export default function Car({
  carRef,
  track,
  items,
  collectedRef,
  onHudTick,
}) {
  const gameState = useGameStore((s) => s.gameState)
  const mode = useGameStore((s) => s.mode)
  const mySlot = useGameStore((s) => s.mySlot)
  const runId = useGameStore((s) => s.runId)
  const finishRace = useGameStore((s) => s.finishRace)

  const meshRef = useRef(null)
  const boostGlowRef = useRef(null)
  const driftFxRef = useRef(null)
  const steerRef = useRef(0)
  const driftAngleRef = useRef(0)
  const wheelSpinRef = useRef(0)
  const pitchRef = useRef(0)
  const rollRef = useRef(0)
  const trackInfoRef = useRef({})
  const recordedFramesRef = useRef([])
  const recordAccumRef = useRef(0)
  const netEmitAccumRef = useRef(0)
  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    boost: false,
    drift: false,
  })

  const clearKeys = useCallback(() => {
    keysRef.current.forward = false
    keysRef.current.backward = false
    keysRef.current.left = false
    keysRef.current.right = false
    keysRef.current.boost = false
    keysRef.current.drift = false
    resetTouchInput()
  }, [])

  const resetCar = useCallback(() => {
    const car = carRef.current
    const laneOffset = mode === 'multiplayer' ? (mySlot === 0 ? -2.6 : 2.6) : 0
    car.x = track.start.x + track.start.nx * laneOffset
    car.z = track.start.z + track.start.nz * laneOffset
    car.heading = track.start.yaw
    car.speed = 0
    car.segIndex = 0
    car.lap = 1
    car.checkpoint = 0
    car.lapProgress = 0
    car.progress = 0
    car.lateralOffset = 0
    car.nitro = 0
    car.boosting = false
    car.drifting = false
    car.hitTimer = 0
    car.obsCooldown = 0
    car.elapsed = 0
    car.finished = false

    steerRef.current = 0
    driftAngleRef.current = 0
    wheelSpinRef.current = 0
    pitchRef.current = 0
    rollRef.current = 0
    recordedFramesRef.current = []
    recordAccumRef.current = 0
    netEmitAccumRef.current = 0

    const count = items.nitroPickups.length
    collectedRef.current.length = count
    for (let i = 0; i < count; i++) {
      collectedRef.current[i] = false
    }

    if (meshRef.current) {
      meshRef.current.position.set(car.x, 0, car.z)
      meshRef.current.rotation.y = car.heading
    }
    if (boostGlowRef.current) {
      boostGlowRef.current.visible = false
    }
    if (driftFxRef.current) {
      driftFxRef.current.visible = false
    }

    onHudTick?.(0, 0, false, 0, track.length, 0, false, 1, track.totalLaps, false)
  }, [
    carRef,
    collectedRef,
    items.nitroPickups.length,
    mode,
    mySlot,
    onHudTick,
    track,
  ])

  useEffect(() => {
    resetCar()
  }, [resetCar, runId])

  useEffect(() => {
    if (gameState !== 'playing') {
      clearKeys()
      sound.updateEngine(0, false, false, false)
    }
  }, [clearKeys, gameState])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingInInput(e.target)) return
      const action = KEY_MAP[e.code]
      if (!action) return
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault()
      keysRef.current[action] = true
    }

    const onKeyUp = (e) => {
      const action = KEY_MAP[e.code]
      if (!action) return
      keysRef.current[action] = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
    }
  }, [clearKeys])

  useFrame((_, delta) => {
    // In Solo mode, pausing freezes the race; in 1v1 multiplayer, the race continues!
    if (gameState === 'paused' && mode === 'solo') {
      sound.updateEngine(0, false, false, false)
      return
    }

    const dt = Math.min(delta, 0.05)
    const car = carRef.current
    const keys = keysRef.current

    if (gameState === 'menu' || gameState === 'lobby' || gameState === 'countdown') {
      if (meshRef.current) {
        meshRef.current.position.set(car.x, 0, car.z)
        meshRef.current.rotation.y = car.heading
      }
      sound.updateEngine(0, false, false, false)
      return
    }

    if (car.hitTimer > 0) car.hitTimer = Math.max(0, car.hitTimer - dt)
    if (car.obsCooldown > 0) car.obsCooldown = Math.max(0, car.obsCooldown - dt)

    const preInfo = getTrackProgress(
      track,
      car.x,
      car.z,
      car.segIndex,
      trackInfoRef.current,
    )
    const prevLapProgress = car.lapProgress
    car.segIndex = preInfo.segIndex

    const isPlaying = gameState === 'playing' && !car.finished
    const isRaceActive =
      (gameState === 'playing' ||
        (gameState === 'paused' && mode === 'multiplayer')) &&
      !car.finished

    if (isRaceActive) {
      car.elapsed += dt
    }

    const inForward = keys.forward || touchInput.forward
    const inBackward = keys.backward || touchInput.backward
    const inLeft = keys.left || touchInput.left
    const inRight = keys.right || touchInput.right
    const inBoost = keys.boost || touchInput.boost
    // On mobile touch controls, holding Brake while steering at speed triggers handbrake drift
    const mobileDriftIntent =
      touchInput.backward &&
      (touchInput.left || touchInput.right) &&
      car.speed >= DRIFT_MIN_SPEED
    const inDrift = keys.drift || touchInput.drift || mobileDriftIntent

    // Active nitro boost (requires >= 25% nitro to engage, drains while held)
    if (isPlaying && inBoost && car.speed > 5) {
      if (car.boosting && car.nitro > 0) {
        car.nitro = Math.max(0, car.nitro - BOOST_DRAIN_PER_SEC * dt)
        if (car.nitro <= 0) car.boosting = false
      } else if (!car.boosting && car.nitro >= BOOST_MIN_NITRO) {
        car.boosting = true
        car.nitro = Math.max(0, car.nitro - BOOST_DRAIN_PER_SEC * dt)
      }
    } else {
      car.boosting = false
    }

    const maxAllowed = car.boosting
      ? preInfo.isOffRoad
        ? OFFROAD_BOOST_MAX_SPEED
        : BOOST_MAX_SPEED
      : preInfo.isOffRoad
        ? OFFROAD_MAX_SPEED
        : MAX_SPEED

    const prevSpeed = car.speed
    const isThrottle =
      isPlaying &&
      (car.boosting || (inForward && (!inBackward || mobileDriftIntent)))
    const isBraking =
      isPlaying && inBackward && !inForward && !mobileDriftIntent

    if (!isPlaying) {
      const decel = (ROLL_DRAG + AIR_DRAG * car.speed * car.speed) * dt
      if (Math.abs(car.speed) <= decel) car.speed = 0
      else car.speed -= Math.sign(car.speed) * decel
    } else if (isThrottle) {
      if (car.speed < 0) {
        car.speed = Math.min(0, car.speed + BRAKE_DECEL * dt)
      } else if (car.speed > maxAllowed) {
        car.speed = Math.max(maxAllowed, car.speed * Math.exp(-SPEED_BLEED * dt))
      } else {
        // Progressive torque curve: snappy launch, smooth climb toward top speed
        const speedFrac = Math.max(0, Math.min(1, car.speed / maxAllowed))
        const torqueCurve = 1 - speedFrac * 0.68
        const base = car.boosting ? BOOST_ACCEL : BASE_ACCEL
        car.speed = Math.min(maxAllowed, car.speed + base * torqueCurve * dt)
      }
    } else if (isBraking) {
      if (car.speed > 0) {
        car.speed = Math.max(0, car.speed - BRAKE_DECEL * dt)
      } else {
        car.speed = Math.max(MAX_REVERSE, car.speed - REVERSE_ACCEL * dt)
      }
    } else {
      // Smooth rolling + aerodynamic coasting (extra sand drag off-road)
      const roll = ROLL_DRAG + (preInfo.isOffRoad ? OFFROAD_ROLL_DRAG : 0)
      const decel = (roll + AIR_DRAG * car.speed * car.speed) * dt
      if (Math.abs(car.speed) <= decel) car.speed = 0
      else car.speed -= Math.sign(car.speed) * decel
    }

    // Smooth steering ramp-in / self-centering
    const targetSteer = isPlaying
      ? (inLeft ? 1 : 0) - (inRight ? 1 : 0)
      : 0
    const steerRate = targetSteer !== 0 ? STEER_IN_RATE : STEER_RETURN_RATE
    steerRef.current +=
      (targetSteer - steerRef.current) * (1 - Math.exp(-steerRate * dt))
    if (Math.abs(steerRef.current) < 0.002 && targetSteer === 0) {
      steerRef.current = 0
    }

    // Arcade drift: hold Space (or Drift touch button) while steering at speed -> sharper cornering + Nitro charge
    const isDrifting =
      isPlaying &&
      inDrift &&
      car.speed >= DRIFT_MIN_SPEED &&
      Math.abs(steerRef.current) > 0.15
    car.drifting = isDrifting

    if (isDrifting) {
      car.speed = Math.max(DRIFT_MIN_SPEED * 0.75, car.speed - DRIFT_DRAG * dt)
      if (!car.boosting) {
        car.nitro = Math.min(100, car.nitro + DRIFT_NITRO_PER_SEC * dt)
      }
    }

    const absSpeed = Math.abs(car.speed)
    if (absSpeed > 0.15) {
      const lowSpeedScale = Math.min(1, absSpeed / STEER_FULL_SPEED)
      // Grip-limited steering + lift-off turn-in + drift grip bonus
      const liftBonus = !isThrottle ? 1.35 : 1.0
      const driftBonus = isDrifting ? DRIFT_GRIP_BONUS : 1.0
      const grip = (40 + 0.01 * absSpeed * absSpeed) * liftBonus * driftBonus
      const gripTurnRate = grip / Math.max(absSpeed, 1)
      const effectiveTurnRate = Math.min(TURN_RATE * lowSpeedScale, gripTurnRate)
      const steerDir = car.speed >= 0 ? 1 : -1
      car.heading += effectiveTurnRate * steerRef.current * steerDir * dt
    }

    // Smooth visual tail-out slide angle (travel direction stays on car.heading)
    const targetDriftAngle = isDrifting
      ? steerRef.current * DRIFT_VISUAL_ANGLE
      : 0
    driftAngleRef.current +=
      (targetDriftAngle - driftAngleRef.current) * (1 - Math.exp(-8 * dt))

    car.x -= Math.sin(car.heading) * car.speed * dt
    car.z -= Math.cos(car.heading) * car.speed * dt

    // Animate wheels & visual-only chassis pitch (~2°) and roll (~3°)
    wheelSpinRef.current -= (car.speed * dt) / WHEEL_RADIUS
    const longAccel = (car.speed - prevSpeed) / Math.max(dt, 0.001)
    const targetPitch = Math.max(-0.035, Math.min(0.035, longAccel * 0.001))
    const speedNorm = Math.min(1, absSpeed / MAX_SPEED)
    const targetRoll = -steerRef.current * speedNorm * 0.052
    const suspAlpha = 1 - Math.exp(-10 * dt)
    pitchRef.current += (targetPitch - pitchRef.current) * suspAlpha
    rollRef.current += (targetRoll - rollRef.current) * suspAlpha

    // Check nitro pickups near current lap position
    const pickups = items.nitroPickups
    const collected = collectedRef.current
    const lapLen = track.lapLength
    if (isPlaying) {
      for (let i = 0; i < pickups.length; i++) {
        if (collected[i]) continue
        const np = pickups[i]
        const rawDiff = Math.abs(np.s - preInfo.lapProgress)
        if (Math.min(rawDiff, lapLen - rawDiff) > 28) continue
        const dx = car.x - np.x
        const dz = car.z - np.z
        const reach = CAR_HIT_RADIUS + np.radius + 0.4
        if (dx * dx + dz * dz <= reach * reach) {
          collected[i] = true
          car.nitro = Math.min(100, car.nitro + np.amount)
          sound.playNitroPickup()
        }
      }
    }

    const postInfo = getTrackProgress(
      track,
      car.x,
      car.z,
      car.segIndex,
      trackInfoRef.current,
    )
    car.segIndex = postInfo.segIndex

    // Outer canyon corridor clamp
    const maxOffset = CORRIDOR_HALF_WIDTH - CAR_HALF_WIDTH
    if (Math.abs(postInfo.lateralOffset) > maxOffset) {
      const clampedOffset = Math.sign(postInfo.lateralOffset) * maxOffset
      car.x = postInfo.closestX + postInfo.normalX * clampedOffset
      car.z = postInfo.closestZ + postInfo.normalZ * clampedOffset
      car.speed *= 0.85
      postInfo.lateralOffset = clampedOffset
    }

    car.lapProgress = postInfo.lapProgress
    car.lateralOffset = postInfo.lateralOffset

    // Checkpoint-gated lap detection
    if (isPlaying) {
      const lp = postInfo.lapProgress
      if (car.checkpoint === 0 && lp >= lapLen * 0.2 && lp < lapLen * 0.55) {
        car.checkpoint = 1
      } else if (
        car.checkpoint === 1 &&
        lp >= lapLen * 0.5 &&
        lp < lapLen * 0.8
      ) {
        car.checkpoint = 2
      } else if (car.checkpoint === 2 && lp >= lapLen * 0.75) {
        car.checkpoint = 3
      } else if (
        car.checkpoint === 3 &&
        prevLapProgress > lapLen * 0.8 &&
        lp < lapLen * 0.2
      ) {
        if (car.lap < track.totalLaps) {
          car.lap += 1
          car.checkpoint = 0
          for (let i = 0; i < collected.length; i++) {
            collected[i] = false
          }
          sound.playLapChime()
        } else {
          car.finished = true
          car.boosting = false
          car.progress = track.length
          recordedFramesRef.current.push({
            t: Number(car.elapsed.toFixed(2)),
            x: Number(car.x.toFixed(2)),
            z: Number(car.z.toFixed(2)),
            heading: Number(car.heading.toFixed(3)),
            progress: track.length,
          })
          sound.playFinishFanfare()
          sound.updateEngine(0, false, false, false)
          if (mode === 'multiplayer') {
            emitRaceFinish(car.elapsed)
          }
          finishRace(car.elapsed, recordedFramesRef.current)
        }
      }

      if (!car.finished) {
        const effectiveLapS =
          car.checkpoint === 0 && lp > lapLen * 0.85 ? 0 : lp
        car.progress = Math.min(
          track.length,
          (car.lap - 1) * lapLen + effectiveLapS,
        )

        // Capture ~20 Hz ghost samples for Personal Best replay & ?record=true export
        recordAccumRef.current += dt
        if (
          recordedFramesRef.current.length === 0 ||
          recordAccumRef.current >= 0.05
        ) {
          recordAccumRef.current = 0
          recordedFramesRef.current.push({
            t: Number(car.elapsed.toFixed(2)),
            x: Number(car.x.toFixed(2)),
            z: Number(car.z.toFixed(2)),
            heading: Number(car.heading.toFixed(3)),
            progress: Number(car.progress.toFixed(1)),
          })
        }
      }
    }

    if (meshRef.current) {
      meshRef.current.position.set(car.x, 0, car.z)
      meshRef.current.rotation.y = car.heading + driftAngleRef.current
    }
    if (boostGlowRef.current) {
      boostGlowRef.current.visible = car.boosting
    }
    if (driftFxRef.current) {
      driftFxRef.current.visible = isDrifting
    }

    if (mode === 'multiplayer' && isRaceActive) {
      netEmitAccumRef.current += dt
      if (netEmitAccumRef.current >= 0.05) {
        netEmitAccumRef.current = 0
        emitCarState({
          x: Number(car.x.toFixed(2)),
          z: Number(car.z.toFixed(2)),
          heading: Number(car.heading.toFixed(3)),
          driftAngle: Number(driftAngleRef.current.toFixed(3)),
          speed: Number(car.speed.toFixed(1)),
          boosting: car.boosting,
          drifting: isDrifting,
          progress: Number(car.progress.toFixed(1)),
          lap: car.lap,
        })
      }
    }

    sound.updateEngine(
      Math.abs(car.speed) / MAX_SPEED,
      car.boosting,
      isPlaying,
      isThrottle,
      isDrifting,
    )

    onHudTick?.(
      car.speed,
      car.progress,
      postInfo.isOffRoad,
      car.elapsed,
      track.length,
      car.nitro,
      car.boosting,
      car.lap,
      track.totalLaps,
      isDrifting,
    )
  })

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      <CarModel
        bodyColor="#B8A382"
        accentColor="#3C3936"
        steerRef={steerRef}
        wheelSpinRef={wheelSpinRef}
        pitchRef={pitchRef}
        rollRef={rollRef}
        boostGlowRef={boostGlowRef}
        driftFxRef={driftFxRef}
      />
    </group>
  )
}
