import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGameStore } from '../state/store'

const CAM_DISTANCE = 9
const SPEED_DIST_ADD = 1.6 // extra pull-back (m) at top road speed
const BOOST_DIST_ADD = 2 // extra pull-back (m) when Shift nitro is active
const CAM_HEIGHT = 4.0
const LOOK_AHEAD = 6
const LOOK_HEIGHT = 0.8
const ANGLE_STIFFNESS = 6.5
const DIST_STIFFNESS = 6
const FOV_STIFFNESS = 8
const BASE_FOV = 60
const MAX_SPEED_FOV_ADD = 18 // 60° -> 78° at top road speed
const BOOST_FOV_ADD = 6 // up to 84° under Shift nitro boost
const TOP_SPEED_REF = 58

function isTypingInInput(target) {
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

/**
 * Chase camera that smooths heading angle, applies controlled speed/nitro
 * distance pull-back, and supports instant Look-Back while holding Q.
 */
export default function FollowCamera({ carRef }) {
  const { camera } = useThree()
  const gameState = useGameStore((s) => s.gameState)
  const camHeadingRef = useRef(0)
  const camDistRef = useRef(CAM_DISTANCE)
  const lookBackRef = useRef(false)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingInInput(e.target)) return
      if (e.code === 'KeyQ') lookBackRef.current = true
    }
    const onKeyUp = (e) => {
      if (e.code === 'KeyQ') lookBackRef.current = false
    }
    const onBlur = () => {
      lookBackRef.current = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  useEffect(() => {
    const car = carRef.current
    camHeadingRef.current = car.heading
    camera.position.set(
      car.x + Math.sin(car.heading) * CAM_DISTANCE,
      CAM_HEIGHT,
      car.z + Math.cos(car.heading) * CAM_DISTANCE,
    )
    camera.lookAt(
      car.x - Math.sin(car.heading) * LOOK_AHEAD,
      LOOK_HEIGHT,
      car.z - Math.cos(car.heading) * LOOK_AHEAD,
    )
  }, [camera, carRef])

  useFrame(({ camera: activeCam, clock }, delta) => {
    const dt = Math.min(delta, 0.05)
    const car = carRef.current

    const speedRatio = Math.min(1, Math.abs(car.speed) / TOP_SPEED_REF)
    if (gameState === 'menu' || gameState === 'lobby' || gameState === 'countdown') {
      camHeadingRef.current = car.heading
      camDistRef.current = CAM_DISTANCE
    } else {
      const diff = Math.atan2(
        Math.sin(car.heading - camHeadingRef.current),
        Math.cos(car.heading - camHeadingRef.current),
      )
      camHeadingRef.current += diff * (1 - Math.exp(-ANGLE_STIFFNESS * dt))

      const targetDist =
        CAM_DISTANCE +
        speedRatio * SPEED_DIST_ADD +
        (car.boosting ? BOOST_DIST_ADD : 0)
      camDistRef.current +=
        (targetDist - camDistRef.current) * (1 - Math.exp(-DIST_STIFFNESS * dt))
    }

    const camH = camHeadingRef.current
    const dist = camDistRef.current
    let shakeX = 0
    let shakeY = 0
    if (car.hitTimer > 0) {
      const t = clock.getElapsedTime() * 48
      const amp = (car.hitTimer / 0.6) * 0.4
      shakeX = Math.sin(t) * amp
      shakeY = Math.cos(t * 1.3) * amp * 0.6
    }

    // Forward is (-sin(h), -cos(h)); holding Q flips camera in front looking back
    const lookBack = lookBackRef.current && gameState === 'playing'
    if (lookBack) {
      activeCam.position.set(
        car.x - Math.sin(car.heading) * dist + shakeX,
        CAM_HEIGHT + shakeY,
        car.z - Math.cos(car.heading) * dist,
      )
      activeCam.lookAt(
        car.x + Math.sin(car.heading) * LOOK_AHEAD,
        LOOK_HEIGHT,
        car.z + Math.cos(car.heading) * LOOK_AHEAD,
      )
    } else {
      activeCam.position.set(
        car.x + Math.sin(camH) * dist + shakeX,
        CAM_HEIGHT + shakeY,
        car.z + Math.cos(camH) * dist,
      )
      activeCam.lookAt(
        car.x - Math.sin(car.heading) * LOOK_AHEAD,
        LOOK_HEIGHT,
        car.z - Math.cos(car.heading) * LOOK_AHEAD,
      )
    }

    if ('fov' in activeCam) {
      const targetFov =
        BASE_FOV +
        speedRatio * MAX_SPEED_FOV_ADD +
        (car.boosting ? BOOST_FOV_ADD : 0)
      const fovAlpha = 1 - Math.exp(-FOV_STIFFNESS * dt)
      const nextFov = activeCam.fov + (targetFov - activeCam.fov) * fovAlpha
      if (Math.abs(nextFov - activeCam.fov) > 0.02) {
        activeCam.fov = nextFov
        activeCam.updateProjectionMatrix()
      }
    }
  })

  return null
}
