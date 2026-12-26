import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import Scenery from './Scenery'
import {
  ROAD_HALF_WIDTH,
  SEGMENT_LENGTH,
  SHOULDER_HALF_WIDTH,
} from './trackMath'

function buildLoopRibbonGeometry(points, halfWidth, y) {
  const count = points.length
  const ringCount = count + 1 // extra closing ring back to points[0]
  const positions = new Float32Array(ringCount * 2 * 3)
  const uvs = new Float32Array(ringCount * 2 * 2)
  const indices = []

  for (let i = 0; i < ringCount; i++) {
    const p = points[i % count]
    const lx = p.x - p.nx * halfWidth
    const lz = p.z - p.nz * halfWidth
    const rx = p.x + p.nx * halfWidth
    const rz = p.z + p.nz * halfWidth

    const base = i * 6
    positions[base] = lx
    positions[base + 1] = y
    positions[base + 2] = lz
    positions[base + 3] = rx
    positions[base + 4] = y
    positions[base + 5] = rz

    const uvBase = i * 4
    const v = (i * SEGMENT_LENGTH) / 20
    uvs[uvBase] = 0
    uvs[uvBase + 1] = v
    uvs[uvBase + 2] = 1
    uvs[uvBase + 3] = v

    if (i < count) {
      const i0 = i * 2
      const i1 = i0 + 1
      const i2 = i0 + 2
      const i3 = i0 + 3
      indices.push(i0, i1, i2, i1, i3, i2)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildCenterDashesGeometry(points, halfWidth = 0.22, y = 0.045) {
  const count = points.length
  const positions = []
  const indices = []
  let vertCount = 0

  // Draw 10 m dashes around the loop, leaving the start/finish line area clear
  for (let i = 2; i < count - 2; i += 2) {
    const a = points[i]
    const b = points[(i + 1) % count]
    positions.push(
      a.x - a.nx * halfWidth, y, a.z - a.nz * halfWidth,
      a.x + a.nx * halfWidth, y, a.z + a.nz * halfWidth,
      b.x - b.nx * halfWidth, y, b.z - b.nz * halfWidth,
      b.x + b.nx * halfWidth, y, b.z + b.nz * halfWidth,
    )
    indices.push(
      vertCount, vertCount + 1, vertCount + 2,
      vertCount + 1, vertCount + 3, vertCount + 2,
    )
    vertCount += 4
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function StartFinishGate({ point }) {
  return (
    <group position={[point.x, 0, point.z]} rotation={[0, point.yaw, 0]}>
      {/* Start/Finish stripe across the road */}
      <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROAD_HALF_WIDTH * 2, 2.0]} />
        <meshBasicMaterial color="#EFE6D5" />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROAD_HALF_WIDTH * 2, 0.65]} />
        <meshBasicMaterial color="#38BDF8" />
      </mesh>

      {/* Overhead Start/Finish arch */}
      <mesh position={[-ROAD_HALF_WIDTH - 1, 4, 0]} castShadow>
        <boxGeometry args={[0.9, 8, 0.9]} />
        <meshStandardMaterial color="#2B2724" roughness={0.8} />
      </mesh>
      <mesh position={[ROAD_HALF_WIDTH + 1, 4, 0]} castShadow>
        <boxGeometry args={[0.9, 8, 0.9]} />
        <meshStandardMaterial color="#2B2724" roughness={0.8} />
      </mesh>
      <mesh position={[0, 7.6, 0]} castShadow>
        <boxGeometry args={[ROAD_HALF_WIDTH * 2 + 3.2, 1.2, 1.1]} />
        <meshStandardMaterial color="#8B3A1E" roughness={0.75} />
      </mesh>

      {/* Landmark wasteland finish tower beside the Start/Finish straight */}
      <group position={[ROAD_HALF_WIDTH + 8, 0, -4]}>
        {[
          [-2.2, -2.2],
          [2.2, -2.2],
          [-2.2, 2.2],
          [2.2, 2.2],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx, 6, lz]} castShadow>
            <boxGeometry args={[0.55, 12, 0.55]} />
            <meshStandardMaterial color="#2B2724" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 14.2, 0]} castShadow>
          <cylinderGeometry args={[4.2, 4.2, 5.2, 14]} />
          <meshStandardMaterial color="#6D5E52" roughness={0.8} />
        </mesh>
        <mesh position={[0, 14.2, 0]}>
          <cylinderGeometry args={[4.28, 4.28, 1.2, 14]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.35} />
        </mesh>
        <mesh position={[0, 18.2, 0]} castShadow>
          <coneGeometry args={[4.6, 2.8, 14]} />
          <meshStandardMaterial color="#8B3A1E" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

/**
 * Instanced roadside marker posts spaced every 20 m along both shoulders
 * to give strong peripheral optical flow and speed perception.
 */
function RoadsideMarkers({ track }) {
  const postRef = useRef(null)
  const capRef = useRef(null)

  const posts = useMemo(() => {
    const list = []
    const offset = SHOULDER_HALF_WIDTH + 0.65
    for (let i = 2; i < track.points.length - 1; i += 2) {
      const p = track.points[i]
      for (const side of [-1, 1]) {
        list.push({
          x: p.x + p.nx * side * offset,
          z: p.z + p.nz * side * offset,
          yaw: p.yaw,
        })
      }
    }
    return list
  }, [track])

  useLayoutEffect(() => {
    const postMesh = postRef.current
    const capMesh = capRef.current
    if (!postMesh || !capMesh) return
    const dummy = new THREE.Object3D()

    posts.forEach((pt, idx) => {
      dummy.position.set(pt.x, 0.65, pt.z)
      dummy.rotation.set(0, pt.yaw, 0)
      dummy.scale.set(1, 1, 1)
      dummy.updateMatrix()
      postMesh.setMatrixAt(idx, dummy.matrix)

      dummy.position.set(pt.x, 1.24, pt.z)
      dummy.updateMatrix()
      capMesh.setMatrixAt(idx, dummy.matrix)
    })

    postMesh.instanceMatrix.needsUpdate = true
    capMesh.instanceMatrix.needsUpdate = true
  }, [posts])

  if (posts.length === 0) return null

  return (
    <group>
      <instancedMesh ref={postRef} args={[null, null, posts.length]} castShadow>
        <boxGeometry args={[0.2, 1.3, 0.2]} />
        <meshStandardMaterial color="#3B342E" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[null, null, posts.length]}>
        <boxGeometry args={[0.24, 0.18, 0.24]} />
        <meshBasicMaterial color="#E5A952" />
      </instancedMesh>
    </group>
  )
}

/**
 * Renders the seeded closed-loop desert circuit, dirt shoulders, dashed centerline,
 * Start/Finish landmark tower gate, and outer canyon scenery rocks.
 */
export default function Road({ track }) {
  const { roadGeo, shoulderGeo, dashesGeo } = useMemo(() => {
    return {
      roadGeo: buildLoopRibbonGeometry(track.points, ROAD_HALF_WIDTH, 0.03),
      shoulderGeo: buildLoopRibbonGeometry(
        track.points,
        SHOULDER_HALF_WIDTH,
        0.015,
      ),
      dashesGeo: buildCenterDashesGeometry(track.points),
    }
  }, [track])

  useEffect(() => {
    return () => {
      roadGeo.dispose()
      shoulderGeo.dispose()
      dashesGeo.dispose()
    }
  }, [roadGeo, shoulderGeo, dashesGeo])

  return (
    <group>
      {/* Packed dirt road shoulder */}
      <mesh geometry={shoulderGeo} receiveShadow>
        <meshStandardMaterial color="#96683C" roughness={0.95} />
      </mesh>

      {/* Main drivable tarmac/packed wasteland road */}
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial color="#37322E" roughness={0.9} />
      </mesh>

      {/* Center dashed line */}
      <mesh geometry={dashesGeo}>
        <meshBasicMaterial color="#C9A875" />
      </mesh>

      <StartFinishGate point={track.start} />
      <RoadsideMarkers key={`markers-${track.seed}`} track={track} />
      <Scenery key={`scenery-${track.seed}`} track={track} />
    </group>
  )
}
