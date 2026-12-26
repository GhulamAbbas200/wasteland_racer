import { useEffect, useRef } from 'react'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useGameStore } from '../state/store'
import CarModel from './CarModel'
import { sampleGhostFrame } from './ghostMath'

/**
 * Semi-transparent ghost opponent with smooth 20 Hz frame interpolation,
 * zero collision, and a floating nameplate.
 */
export default function Ghost({
  ghost,
  carRef,
  index,
  ghostProgressRef,
  ghostPositionsRef,
}) {
  const gameState = useGameStore((s) => s.gameState)
  const runId = useGameStore((s) => s.runId)

  const groupRef = useRef(null)
  const wheelSpinRef = useRef(0)
  const cursorRef = useRef(0)
  const sampleRef = useRef({
    x: 0,
    z: 0,
    heading: 0,
    progress: 0,
    finished: false,
    cursor: 0,
  })

  // Place ghost cleanly on its starting spot on track / run reset
  useEffect(() => {
    cursorRef.current = 0
    const s = sampleGhostFrame(ghost.frames, 0, 0, sampleRef.current)
    if (groupRef.current) {
      groupRef.current.position.set(s.x, 0, s.z)
      groupRef.current.rotation.y = s.heading
    }
    if (ghostProgressRef?.current) {
      ghostProgressRef.current[index] = 0
    }
    if (ghostPositionsRef?.current) {
      ghostPositionsRef.current[index] = { x: s.x, z: s.z }
    }
  }, [ghost, ghostPositionsRef, ghostProgressRef, index, runId])

  useFrame((_, delta) => {
    if (gameState === 'paused') return

    const dt = Math.min(delta, 0.05)
    const elapsed =
      gameState === 'playing' || gameState === 'results'
        ? carRef.current.elapsed
        : 0

    const prevX = sampleRef.current.x
    const prevZ = sampleRef.current.z
    const s = sampleGhostFrame(
      ghost.frames,
      elapsed,
      cursorRef.current,
      sampleRef.current,
    )
    cursorRef.current = s.cursor

    if (groupRef.current) {
      groupRef.current.position.set(s.x, 0, s.z)
      groupRef.current.rotation.y = s.heading
    }

    if (gameState === 'playing' && !s.finished) {
      const moved = Math.hypot(s.x - prevX, s.z - prevZ)
      wheelSpinRef.current -= moved / 0.36
    } else if (dt > 0 && gameState === 'menu') {
      wheelSpinRef.current = 0
    }

    if (ghostProgressRef?.current) {
      ghostProgressRef.current[index] = s.progress
    }
    if (ghostPositionsRef?.current) {
      const slot = ghostPositionsRef.current[index]
      if (slot) {
        slot.x = s.x
        slot.z = s.z
      } else {
        ghostPositionsRef.current[index] = { x: s.x, z: s.z }
      }
    }
  })

  const showLabel = gameState === 'countdown' || gameState === 'playing'

  return (
    <group ref={groupRef}>
      <CarModel
        bodyColor={ghost.bodyColor}
        accentColor={ghost.accentColor}
        transparent
        opacity={0.48}
        wheelSpinRef={wheelSpinRef}
      />
      {showLabel && (
        <Html
          position={[0, 2.25, 0]}
          center
          distanceFactor={18}
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              padding: '2px 8px',
              borderRadius: 999,
              background: 'rgba(43, 39, 36, 0.82)',
              border: `1px solid ${ghost.bodyColor}`,
              color: '#F5EFE6',
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              letterSpacing: 0.4,
            }}
          >
            {ghost.name}
          </div>
        </Html>
      )}
    </group>
  )
}
