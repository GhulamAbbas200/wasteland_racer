import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  CORRIDOR_HALF_WIDTH,
  SHOULDER_HALF_WIDTH,
  createRng,
} from './trackMath'

function isClearOfTrack(track, x, z, minClearance) {
  const minSq = minClearance * minClearance
  const pts = track.points
  for (let k = 0; k < pts.length; k++) {
    const dx = x - pts[k].x
    const dz = z - pts[k].z
    if (dx * dx + dz * dz < minSq) return false
  }
  return true
}

/**
 * Replaces placeholder brown boxes with cohesive low-poly wasteland scenery:
 * - Faceted sandstone boulders & tapered mini-buttes
 * - Desert highway utility T-poles
 * - Dusty sage scrub bushes along the sand verge
 * - Weathered roadside billboard frames
 * All instanced for high FPS on standard laptops.
 */
export default function Scenery({ track }) {
  const boulderRef = useRef(null)
  const butteRef = useRef(null)
  const bushRef = useRef(null)
  const poleMastRef = useRef(null)
  const poleArmRef = useRef(null)

  const data = useMemo(() => {
    const rng = createRng(`${track.seed}-wasteland-scenery`)
    const boulders = []
    const buttes = []
    const bushes = []
    const poles = []
    const billboards = []

    const pts = track.points
    for (let i = 0; i < pts.length; i++) {
      // Keep the Start/Finish gate & tower area uncluttered
      if (i < 4 || i > pts.length - 4) continue
      const p = pts[i]

      // 1. Desert highway utility poles every 70 m along the right side
      if (i % 7 === 0) {
        const dist = SHOULDER_HALF_WIDTH + 4.8
        const x = p.x + p.nx * dist
        const z = p.z + p.nz * dist
        if (isClearOfTrack(track, x, z, SHOULDER_HALF_WIDTH + 3.2)) {
          poles.push({ x, z, yaw: p.yaw, lean: (rng() - 0.5) * 0.08 })
        }
      }

      // 2. Weathered billboard frames at ~4 scenic spots around the loop
      if (i % 24 === 12) {
        const side = i % 48 === 12 ? -1 : 1
        const dist = SHOULDER_HALF_WIDTH + 7.5
        const x = p.x + p.nx * side * dist
        const z = p.z + p.nz * side * dist
        if (isClearOfTrack(track, x, z, SHOULDER_HALF_WIDTH + 5.5)) {
          billboards.push({
            x,
            z,
            yaw: p.yaw + (side === 1 ? -0.35 : 0.35),
          })
        }
      }

      // 3. Dry sage desert scrub bushes along the sand verge
      if (i % 2 === 0) {
        for (const side of [-1, 1]) {
          if (rng() < 0.48) continue
          const dist = SHOULDER_HALF_WIDTH + 2.2 + rng() * 11
          const x = p.x + p.nx * side * dist
          const z = p.z + p.nz * side * dist
          if (!isClearOfTrack(track, x, z, SHOULDER_HALF_WIDTH + 1.8)) continue
          bushes.push({
            x,
            z,
            sx: 0.75 + rng() * 1.1,
            sy: 0.55 + rng() * 0.75,
            sz: 0.75 + rng() * 1.1,
            ry: rng() * Math.PI * 2,
          })
        }
      }

      // 4. Faceted sandstone boulders & tapered flat-top mini-buttes outside corridor
      if (i % 3 === 0) {
        for (const side of [-1, 1]) {
          if (rng() < 0.38) continue
          const dist = CORRIDOR_HALF_WIDTH + 5 + rng() * 20
          const x = p.x + p.nx * side * dist
          const z = p.z + p.nz * side * dist
          if (!isClearOfTrack(track, x, z, CORRIDOR_HALF_WIDTH + 4)) continue

          if (rng() < 0.42) {
            buttes.push({
              x,
              z,
              sx: 4.5 + rng() * 6.5,
              sy: 3.5 + rng() * 7.5,
              sz: 4.5 + rng() * 6.5,
              ry: rng() * Math.PI * 2,
            })
          } else {
            boulders.push({
              x,
              z,
              sx: 2.2 + rng() * 3.8,
              sy: 1.5 + rng() * 2.8,
              sz: 2.2 + rng() * 3.8,
              ry: rng() * Math.PI * 2,
            })
          }
        }
      }
    }

    return { boulders, buttes, bushes, poles, billboards }
  }, [track])

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()

    if (boulderRef.current) {
      data.boulders.forEach((b, idx) => {
        dummy.position.set(b.x, b.sy * 0.38, b.z)
        dummy.rotation.set(0.2, b.ry, 0.15)
        dummy.scale.set(b.sx, b.sy, b.sz)
        dummy.updateMatrix()
        boulderRef.current.setMatrixAt(idx, dummy.matrix)
      })
      boulderRef.current.instanceMatrix.needsUpdate = true
    }

    if (butteRef.current) {
      data.buttes.forEach((b, idx) => {
        dummy.position.set(b.x, b.sy * 0.45, b.z)
        dummy.rotation.set(0, b.ry, 0)
        dummy.scale.set(b.sx, b.sy, b.sz)
        dummy.updateMatrix()
        butteRef.current.setMatrixAt(idx, dummy.matrix)
      })
      butteRef.current.instanceMatrix.needsUpdate = true
    }

    if (bushRef.current) {
      data.bushes.forEach((b, idx) => {
        dummy.position.set(b.x, b.sy * 0.42, b.z)
        dummy.rotation.set(0, b.ry, 0)
        dummy.scale.set(b.sx, b.sy, b.sz)
        dummy.updateMatrix()
        bushRef.current.setMatrixAt(idx, dummy.matrix)
      })
      bushRef.current.instanceMatrix.needsUpdate = true
    }

    if (poleMastRef.current && poleArmRef.current) {
      data.poles.forEach((p, idx) => {
        dummy.position.set(p.x, 4.4, p.z)
        dummy.rotation.set(p.lean, p.yaw, p.lean * 0.6)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        poleMastRef.current.setMatrixAt(idx, dummy.matrix)

        dummy.position.set(p.x, 8.2, p.z)
        dummy.rotation.set(p.lean, p.yaw, p.lean * 0.6)
        dummy.updateMatrix()
        poleArmRef.current.setMatrixAt(idx, dummy.matrix)
      })
      poleMastRef.current.instanceMatrix.needsUpdate = true
      poleArmRef.current.instanceMatrix.needsUpdate = true
    }
  }, [data])

  return (
    <group>
      {/* Faceted sandstone boulders */}
      {data.boulders.length > 0 && (
        <instancedMesh
          ref={boulderRef}
          args={[null, null, data.boulders.length]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#B06B3B" roughness={0.94} flatShading />
        </instancedMesh>
      )}

      {/* Tapered flat-top mini-buttes */}
      {data.buttes.length > 0 && (
        <instancedMesh
          ref={butteRef}
          args={[null, null, data.buttes.length]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.58, 1.0, 1, 7]} />
          <meshStandardMaterial color="#9E5632" roughness={0.95} flatShading />
        </instancedMesh>
      )}

      {/* Dry sage desert scrub bushes */}
      {data.bushes.length > 0 && (
        <instancedMesh
          ref={bushRef}
          args={[null, null, data.bushes.length]}
          castShadow
        >
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color="#6B744E" roughness={0.96} flatShading />
        </instancedMesh>
      )}

      {/* Desert highway utility T-poles */}
      {data.poles.length > 0 && (
        <>
          <instancedMesh
            ref={poleMastRef}
            args={[null, null, data.poles.length]}
            castShadow
          >
            <cylinderGeometry args={[0.12, 0.18, 9, 6]} />
            <meshStandardMaterial color="#4A3B31" roughness={0.92} />
          </instancedMesh>
          <instancedMesh
            ref={poleArmRef}
            args={[null, null, data.poles.length]}
            castShadow
          >
            <boxGeometry args={[2.6, 0.16, 0.16]} />
            <meshStandardMaterial color="#4A3B31" roughness={0.92} />
          </instancedMesh>
        </>
      )}

      {/* Weathered wasteland highway billboard frames */}
      {data.billboards.map((bb, idx) => (
        <group key={idx} position={[bb.x, 0, bb.z]} rotation={[0, bb.yaw, 0]}>
          <mesh position={[-2.1, 2.8, 0]} castShadow>
            <boxGeometry args={[0.28, 5.6, 0.28]} />
            <meshStandardMaterial color="#3B3530" roughness={0.85} />
          </mesh>
          <mesh position={[2.1, 2.8, 0]} castShadow>
            <boxGeometry args={[0.28, 5.6, 0.28]} />
            <meshStandardMaterial color="#3B3530" roughness={0.85} />
          </mesh>
          <mesh position={[0, 4.9, 0]} castShadow>
            <boxGeometry args={[5.4, 2.3, 0.2]} />
            <meshStandardMaterial color="#8B3A1E" roughness={0.82} />
          </mesh>
          <mesh position={[0, 4.9, 0.12]}>
            <planeGeometry args={[4.8, 1.75]} />
            <meshStandardMaterial color="#D4B58D" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
