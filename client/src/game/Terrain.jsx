import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CORRIDOR_HALF_WIDTH, createRng } from './trackMath'

const TERRAIN_SIZE = 1600
const TERRAIN_SEGMENTS = 96

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Procedural low-poly desert canyon heightfield with vertex-colored sand,
 * ochre slopes, and rust-red mesas. Stays completely flat (y = -0.02) inside
 * the drivable road corridor (|d| <= CORRIDOR_HALF_WIDTH) so road never clips.
 */
export default function Terrain({ track }) {
  const geometry = useMemo(() => {
    const rng = createRng(`${track.seed}-terrain`)
    const p1 = rng() * Math.PI * 2
    const p2 = rng() * Math.PI * 2
    const p3 = rng() * Math.PI * 2

    const geo = new THREE.PlaneGeometry(
      TERRAIN_SIZE,
      TERRAIN_SIZE,
      TERRAIN_SEGMENTS,
      TERRAIN_SEGMENTS,
    )
    geo.rotateX(-Math.PI / 2)

    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)

    const cSand = new THREE.Color('#C2955D')
    const cOchre = new THREE.Color('#A86A3D')
    const cRust = new THREE.Color('#8B3A1E')
    const tmpColor = new THREE.Color()

    const pts = track.points
    const cx = track.centerX
    const cz = track.centerZ

    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i)
      const lz = pos.getZ(i)
      const wx = lx + cx
      const wz = lz + cz

      // Find minimum distance to the closed-loop road centerline
      let minDistSq = Infinity
      for (let k = 0; k < pts.length; k++) {
        const dx = wx - pts[k].x
        const dz = wz - pts[k].z
        const dSq = dx * dx + dz * dz
        if (dSq < minDistSq) minDistSq = dSq
      }
      const dist = Math.sqrt(minDistSq)

      // Smoothly ramp height from 0 inside the corridor to canyon dunes/mesas outside
      const mask = smoothstep(CORRIDOR_HALF_WIDTH + 1, CORRIDOR_HALF_WIDTH + 48, dist)

      let y = -0.02
      if (mask > 0.001) {
        const ridgeA =
          Math.sin(wx * 0.011 + p1) * Math.cos(wz * 0.013 + p2) * 14
        const ridgeB =
          Math.sin((wx + wz) * 0.023 + p3) * 6.5 +
          Math.cos((wx - wz) * 0.019 + p1) * 5.5
        const mesa = Math.max(0, ridgeA + ridgeB + 9)
        // Subtle flat-top mesa terrace feel
        const terraced = mesa > 18 ? 18 + (mesa - 18) * 0.35 : mesa
        y = -0.02 + mask * terraced
      }

      pos.setY(i, y)

      // Vertex color gradient: sand valley -> ochre slopes -> rust mesa tops
      const hNorm = Math.max(0, Math.min(1, y / 22))
      if (hNorm < 0.45) {
        tmpColor.lerpColors(cSand, cOchre, hNorm / 0.45)
      } else {
        tmpColor.lerpColors(cOchre, cRust, (hNorm - 0.45) / 0.55)
      }
      colors[i * 3] = tmpColor.r
      colors[i * 3 + 1] = tmpColor.g
      colors[i * 3 + 2] = tmpColor.b
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [track])

  useEffect(() => {
    return () => {
      geometry.dispose()
    }
  }, [geometry])

  return (
    <group>
      {/* Seeded canyon heightfield around the circuit */}
      <mesh
        geometry={geometry}
        position={[track.centerX, 0, track.centerZ]}
        receiveShadow
      >
        <meshStandardMaterial
          vertexColors
          roughness={0.96}
          flatShading
        />
      </mesh>

      {/* Distant horizon sand skirt beyond the heightfield */}
      <mesh
        position={[track.centerX, -0.35, track.centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[5000, 5000]} />
        <meshBasicMaterial color="#C2955D" />
      </mesh>

      {/* Low desert sun disc on the hazy horizon */}
      <mesh position={[track.centerX + 220, 125, track.centerZ - 520]}>
        <sphereGeometry args={[28, 16, 16]} />
        <meshBasicMaterial color="#FDE68A" fog={false} />
      </mesh>
    </group>
  )
}
