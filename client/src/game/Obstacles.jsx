import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

function ObstacleMesh({ obs }) {
  if (obs.kind === 'barrier') {
    return (
      <group position={[obs.x, 0, obs.z]} rotation={[0, obs.yaw, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.2, 1.1, 0.9]} />
          <meshStandardMaterial color="#8B3A1E" roughness={0.85} />
        </mesh>
        <mesh position={[-0.85, 1.18, 0]} castShadow>
          <boxGeometry args={[0.8, 0.16, 0.95]} />
          <meshBasicMaterial color="#F59E0B" />
        </mesh>
        <mesh position={[0.85, 1.18, 0]} castShadow>
          <boxGeometry args={[0.8, 0.16, 0.95]} />
          <meshBasicMaterial color="#F59E0B" />
        </mesh>
      </group>
    )
  }

  // 'wreck' — rusted derelict car hull
  return (
    <group position={[obs.x, 0, obs.z]} rotation={[0, obs.yaw, 0.12]}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.75, 3.3]} />
        <meshStandardMaterial color="#5C2D1C" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0.2]} castShadow>
        <boxGeometry args={[1.4, 0.5, 1.5]} />
        <meshStandardMaterial color="#2B2724" roughness={0.85} />
      </mesh>
    </group>
  )
}

/**
 * Renders seeded road obstacles and rotating bright-blue nitro pickups.
 * Reads `collectedRef` inside useFrame to toggle pickup visibility with zero React re-renders.
 */
export default function Obstacles({ items, collectedRef }) {
  const pickupRefs = useRef([])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const collected = collectedRef?.current
    const list = items.nitroPickups

    for (let i = 0; i < list.length; i++) {
      const grp = pickupRefs.current[i]
      if (!grp) continue
      const isCollected = Boolean(collected && collected[i])
      grp.visible = !isCollected
      if (!isCollected) {
        grp.rotation.y = t * 2.2 + i * 0.7
        grp.position.y = 0.85 + Math.sin(t * 3.4 + i) * 0.18
      }
    }
  })

  return (
    <group>
      {items.obstacles.map((obs) => (
        <ObstacleMesh key={obs.id} obs={obs} />
      ))}

      {items.nitroPickups.map((np, idx) => (
        <group
          key={np.id}
          ref={(el) => {
            pickupRefs.current[idx] = el
          }}
          position={[np.x, 0.85, np.z]}
        >
          {/* Glowing nitro canister */}
          <mesh castShadow>
            <cylinderGeometry args={[0.72, 0.72, 1.3, 12]} />
            <meshStandardMaterial
              color="#0EA5E9"
              emissive="#0284C7"
              emissiveIntensity={0.65}
              roughness={0.25}
            />
          </mesh>
          {/* Ground beacon ring so pickups read clearly at high speed */}
          <mesh position={[0, -0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.25, 1.65, 20]} />
            <meshBasicMaterial color="#38BDF8" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
