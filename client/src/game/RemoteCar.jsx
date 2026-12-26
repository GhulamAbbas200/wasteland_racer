import { useEffect, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { remoteCarState } from '../net/socket'
import { useGameStore } from '../state/store'
import CarModel from './CarModel'

const INTERP_STIFFNESS = 14
const WHEEL_RADIUS = 0.36

/**
 * Renders the 1v1 online opponent car, smoothly interpolating ~20 Hz
 * Socket.IO snapshots with animated wheels, nitro FX, drift sparks, and nameplate.
 */
export default function RemoteCar({ track }) {
  const gameState = useGameStore((s) => s.gameState)
  const runId = useGameStore((s) => s.runId)
  const mySocketId = useGameStore((s) => s.mySocketId)
  const roomPlayers = useGameStore((s) => s.roomPlayers)

  const opponent = roomPlayers.find((p) => p.id !== mySocketId)
  const oppSlot = opponent ? opponent.slot : 1
  const oppName = opponent?.name || 'Opponent'

  const groupRef = useRef(null)
  const wheelSpinRef = useRef(0)
  const boostGlowRef = useRef(null)
  const driftFxRef = useRef(null)
  const displayRef = useRef({ x: 0, z: 0, rotY: 0 })

  useEffect(() => {
    const laneOffset = oppSlot === 0 ? -2.6 : 2.6
    const startX = track.start.x + track.start.nx * laneOffset
    const startZ = track.start.z + track.start.nz * laneOffset
    const startYaw = track.start.yaw

    displayRef.current.x = startX
    displayRef.current.z = startZ
    displayRef.current.rotY = startYaw
    wheelSpinRef.current = 0

    if (groupRef.current) {
      groupRef.current.position.set(startX, 0, startZ)
      groupRef.current.rotation.y = startYaw
    }
    if (boostGlowRef.current) boostGlowRef.current.visible = false
    if (driftFxRef.current) driftFxRef.current.visible = false
  }, [oppSlot, runId, track])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const disp = displayRef.current

    if (remoteCarState.active) {
      const alpha = 1 - Math.exp(-INTERP_STIFFNESS * dt)
      disp.x += (remoteCarState.x - disp.x) * alpha
      disp.z += (remoteCarState.z - disp.z) * alpha

      const targetRot = remoteCarState.heading + remoteCarState.driftAngle
      const diff = Math.atan2(
        Math.sin(targetRot - disp.rotY),
        Math.cos(targetRot - disp.rotY),
      )
      disp.rotY += diff * alpha

      wheelSpinRef.current -= (remoteCarState.speed * dt) / WHEEL_RADIUS
    }

    if (groupRef.current) {
      groupRef.current.position.set(disp.x, 0, disp.z)
      groupRef.current.rotation.y = disp.rotY
    }
    if (boostGlowRef.current) {
      boostGlowRef.current.visible =
        remoteCarState.active && remoteCarState.boosting
    }
    if (driftFxRef.current) {
      driftFxRef.current.visible =
        remoteCarState.active && remoteCarState.drifting
    }
  })

  if (!opponent) return null

  const showLabel = gameState === 'countdown' || gameState === 'playing'

  return (
    <group ref={groupRef}>
      <CarModel
        bodyColor="#2563EB"
        accentColor="#1E293B"
        wheelSpinRef={wheelSpinRef}
        boostGlowRef={boostGlowRef}
        driftFxRef={driftFxRef}
      />
      {showLabel && (
        <Html
          position={[0, 2.35, 0]}
          center
          distanceFactor={18}
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              padding: '3px 9px',
              borderRadius: 999,
              background: 'rgba(30, 41, 59, 0.9)',
              border: '1px solid #60A5FA',
              color: '#F8FAFC',
              fontSize: 11,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              letterSpacing: 0.4,
            }}
          >
            {oppName}
          </div>
        </Html>
      )}
    </group>
  )
}
