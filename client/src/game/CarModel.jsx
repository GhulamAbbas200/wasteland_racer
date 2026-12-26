import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const FRONT_WHEEL_R = 0.4
const REAR_WHEEL_R = 0.45

function OffroadWheel({
  position,
  radius,
  width,
  wheelSpinRef,
  isFront = false,
  steerRef,
}) {
  const steerGroupRef = useRef(null)
  const spinMeshRef = useRef(null)

  useFrame(() => {
    if (isFront && steerGroupRef.current && steerRef) {
      steerGroupRef.current.rotation.y = steerRef.current * 0.42
    }
    if (spinMeshRef.current && wheelSpinRef) {
      spinMeshRef.current.rotation.x = wheelSpinRef.current
    }
  })

  return (
    <group position={position} ref={steerGroupRef}>
      <group ref={spinMeshRef}>
        {/* Chunky off-road tire */}
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[radius, radius, width, 16]} />
          <meshStandardMaterial color="#1F1D1B" roughness={0.94} />
        </mesh>
        {/* Outer tread shoulder bevels */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[radius * 1.02, radius * 1.02, width * 0.72, 12]} />
          <meshStandardMaterial color="#272422" roughness={0.96} flatShading />
        </mesh>
        {/* Deep-dish alloy rim */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[radius * 0.56, radius * 0.56, width + 0.02, 12]}
          />
          <meshStandardMaterial color="#A8A29E" metalness={0.5} roughness={0.42} />
        </mesh>
        {/* Dark center hub */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[radius * 0.24, radius * 0.24, width + 0.04, 8]}
          />
          <meshStandardMaterial color="#2B2724" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* Cross spokes so tire spin reads clearly */}
        <mesh>
          <boxGeometry args={[width + 0.03, 0.09, radius * 1.04]} />
          <meshStandardMaterial color="#57534E" metalness={0.45} roughness={0.45} />
        </mesh>
        <mesh>
          <boxGeometry args={[width + 0.03, radius * 1.04, 0.09]} />
          <meshStandardMaterial color="#57534E" metalness={0.45} roughness={0.45} />
        </mesh>
      </group>
    </group>
  )
}

function RollBar({ from, to, radius = 0.048, color = '#3C3936', matProps }) {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const dz = to[2] - from[2]
  const len = Math.hypot(dx, dy, dz)
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]

  // Compute Euler rotation aligning +Y cylinder axis with (dx, dy, dz)
  const dirX = dx / (len || 1)
  const dirY = dy / (len || 1)
  const dirZ = dz / (len || 1)
  const rotZ = -Math.asin(Math.max(-1, Math.min(1, dirX)))
  const rotX = Math.atan2(dirZ, dirY)

  return (
    <mesh position={mid} rotation={[rotX, 0, rotZ]} castShadow>
      <cylinderGeometry args={[radius, radius, len, 7]} />
      <meshStandardMaterial color={color} metalness={0.45} roughness={0.55} {...matProps} />
    </mesh>
  )
}

/**
 * Low-poly Baja Desert Dune Buggy built from Three.js primitives:
 * - Wide chunky off-road tires on exposed suspension arms + red coilover shocks
 * - Tubular roll cage with rear X-brace & 4 roof rally floodlights
 * - Exposed rear engine bay, twin glowing exhaust cannons, rear bumper cage
 * - High-mounted rear wing with endplates + animated Nitro & Drift FX
 */
export default function CarModel({
  bodyColor = '#B8A382',
  accentColor = '#3C3936',
  opacity = 1,
  transparent = false,
  steerRef,
  wheelSpinRef,
  pitchRef,
  rollRef,
  boostGlowRef,
  driftFxRef,
}) {
  const chassisRef = useRef(null)
  const leftFlameRef = useRef(null)
  const rightFlameRef = useRef(null)
  const underglowRef = useRef(null)
  const streakRefs = useRef([])
  const driftSparkRefs = useRef([])

  useFrame(({ clock }) => {
    if (chassisRef.current) {
      if (pitchRef) chassisRef.current.rotation.x = pitchRef.current
      if (rollRef) chassisRef.current.rotation.z = rollRef.current
    }

    const t = clock.getElapsedTime()

    if (boostGlowRef?.current?.visible) {
      const pulse = 0.85 + Math.sin(t * 48) * 0.28 + Math.cos(t * 29) * 0.14
      if (leftFlameRef.current) leftFlameRef.current.scale.set(1, pulse, 1)
      if (rightFlameRef.current) {
        rightFlameRef.current.scale.set(1, 0.85 + Math.cos(t * 52) * 0.28, 1)
      }
      if (underglowRef.current) {
        const g = 1 + Math.sin(t * 24) * 0.06
        underglowRef.current.scale.set(g, g, 1)
      }
      for (let i = 0; i < 4; i++) {
        const streak = streakRefs.current[i]
        if (!streak) continue
        const phase = (t * 4.5 + i * 0.25) % 1
        streak.position.z = -2.2 + phase * 5.8
      }
    }

    if (driftFxRef?.current?.visible) {
      for (let i = 0; i < 4; i++) {
        const puff = driftSparkRefs.current[i]
        if (!puff) continue
        const phase = (t * 5.2 + i * 0.25) % 1
        puff.position.z = 1.45 + phase * 2.1
        puff.position.y = 0.18 + phase * 0.36
        const s = 0.7 + phase * 0.9
        puff.scale.set(s, s, s)
      }
    }
  })

  const matProps = transparent ? { transparent: true, opacity } : {}

  return (
    <group>
      {/* Ground contact shadow */}
      {!transparent && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.75, 4.5]} />
          <meshBasicMaterial color="#14110F" transparent opacity={0.42} depthWrite={false} />
        </mesh>
      )}

      {/* 4 wide off-road wheels (pushed outward on exposed suspension) */}
      <OffroadWheel
        position={[-1.14, FRONT_WHEEL_R, -1.32]}
        radius={FRONT_WHEEL_R}
        width={0.36}
        wheelSpinRef={wheelSpinRef}
        steerRef={steerRef}
        isFront
      />
      <OffroadWheel
        position={[1.14, FRONT_WHEEL_R, -1.32]}
        radius={FRONT_WHEEL_R}
        width={0.36}
        wheelSpinRef={wheelSpinRef}
        steerRef={steerRef}
        isFront
      />
      <OffroadWheel
        position={[-1.16, REAR_WHEEL_R, 1.24]}
        radius={REAR_WHEEL_R}
        width={0.48}
        wheelSpinRef={wheelSpinRef}
      />
      <OffroadWheel
        position={[1.16, REAR_WHEEL_R, 1.24]}
        radius={REAR_WHEEL_R}
        width={0.48}
        wheelSpinRef={wheelSpinRef}
      />

      {/* Rear-tire drift dust & spark puffs */}
      <group ref={driftFxRef} visible={false}>
        {[-1.14, 1.14, -1.06, 1.06].map((dx, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              driftSparkRefs.current[idx] = el
            }}
            position={[dx, 0.22, 1.65]}
          >
            <dodecahedronGeometry args={[idx < 2 ? 0.26 : 0.14, 0]} />
            <meshBasicMaterial
              color={idx < 2 ? '#D6B88D' : '#F59E0B'}
              transparent
              opacity={idx < 2 ? 0.55 : 0.9}
            />
          </mesh>
        ))}
      </group>

      {/* Sprung Baja Buggy Body */}
      <group ref={chassisRef} position={[0, 0.44, 0]}>
        {/* Exposed suspension wishbones + red coilover shocks (front & rear) */}
        {[-1, 1].map((side) => (
          <group key={side}>
            {/* Front arm & shock */}
            <RollBar
              from={[side * 0.55, 0.02, -1.32]}
              to={[side * 1.05, -0.02, -1.32]}
              radius={0.04}
              color="#2A2725"
              matProps={matProps}
            />
            <RollBar
              from={[side * 0.65, 0.44, -1.28]}
              to={[side * 0.98, 0.0, -1.32]}
              radius={0.055}
              color="#B91C1C"
              matProps={matProps}
            />
            {/* Rear arm & shock */}
            <RollBar
              from={[side * 0.55, 0.04, 1.24]}
              to={[side * 1.05, 0.02, 1.24]}
              radius={0.045}
              color="#2A2725"
              matProps={matProps}
            />
            <RollBar
              from={[side * 0.68, 0.52, 1.12]}
              to={[side * 0.98, 0.04, 1.24]}
              radius={0.06}
              color="#B91C1C"
              matProps={matProps}
            />
            {/* Side rock-slider rail */}
            <RollBar
              from={[side * 0.78, -0.02, -0.85]}
              to={[side * 0.78, -0.02, 0.85]}
              radius={0.042}
              color={accentColor}
              matProps={matProps}
            />
          </group>
        ))}

        {/* Under-chassis tub & rear skid plate */}
        <mesh position={[0, 0.08, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.3, 3.45]} />
          <meshStandardMaterial color="#272422" roughness={0.9} {...matProps} />
        </mesh>
        <mesh position={[0, 0.02, 1.88]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.72, 0.34, 0.08]} />
          <meshStandardMaterial color="#57534E" metalness={0.5} roughness={0.5} {...matProps} />
        </mesh>

        {/* Main tapered Baja body shell */}
        <mesh position={[0, 0.36, -0.2]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 0.42, 2.75]} />
          <meshStandardMaterial color={bodyColor} roughness={0.72} {...matProps} />
        </mesh>

        {/* Sloped front nose hood */}
        <mesh position={[0, 0.44, -1.35]} rotation={[0.16, 0, 0]} castShadow>
          <boxGeometry args={[1.22, 0.28, 1.1]} />
          <meshStandardMaterial color={bodyColor} roughness={0.7} {...matProps} />
        </mesh>

        {/* Flared rear mud-fenders over rear tires */}
        <mesh position={[-0.95, 0.52, 0.82]} rotation={[0.08, 0, 0.12]} castShadow>
          <boxGeometry args={[0.52, 0.1, 1.05]} />
          <meshStandardMaterial color={bodyColor} roughness={0.75} {...matProps} />
        </mesh>
        <mesh position={[0.95, 0.52, 0.82]} rotation={[0.08, 0, -0.12]} castShadow>
          <boxGeometry args={[0.52, 0.1, 1.05]} />
          <meshStandardMaterial color={bodyColor} roughness={0.75} {...matProps} />
        </mesh>

        {/* Roof panel with crisp white racing stripe */}
        <mesh position={[0, 1.1, -0.05]} castShadow>
          <boxGeometry args={[1.22, 0.09, 1.08]} />
          <meshStandardMaterial color={bodyColor} roughness={0.72} {...matProps} />
        </mesh>
        <mesh position={[0, 1.15, -0.05]}>
          <boxGeometry args={[0.34, 0.02, 1.09]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.65} {...matProps} />
        </mesh>

        {/* 4 Roof Rally Floodlights */}
        {[-0.42, -0.14, 0.14, 0.42].map((lx, idx) => (
          <group key={idx} position={[lx, 1.22, -0.45]}>
            <mesh castShadow>
              <boxGeometry args={[0.2, 0.14, 0.16]} />
              <meshStandardMaterial color="#272422" roughness={0.8} {...matProps} />
            </mesh>
            <mesh position={[0, 0, -0.085]}>
              <boxGeometry args={[0.15, 0.1, 0.02]} />
              <meshBasicMaterial color="#FEF3C7" />
            </mesh>
          </group>
        ))}

        {/* Interior bucket seats (visible through open roll cage) */}
        <mesh position={[-0.32, 0.68, 0.05]}>
          <boxGeometry args={[0.42, 0.52, 0.22]} />
          <meshStandardMaterial color="#1F1D1B" roughness={0.9} {...matProps} />
        </mesh>
        <mesh position={[0.32, 0.68, 0.05]}>
          <boxGeometry args={[0.42, 0.52, 0.22]} />
          <meshStandardMaterial color="#1F1D1B" roughness={0.9} {...matProps} />
        </mesh>

        {/* Tubular Roll Cage (front A-pillars, rear fastback bars, X-brace) */}
        <RollBar from={[-0.64, 0.55, -0.95]} to={[-0.58, 1.1, -0.52]} matProps={matProps} />
        <RollBar from={[0.64, 0.55, -0.95]} to={[0.58, 1.1, -0.52]} matProps={matProps} />
        <RollBar from={[-0.58, 1.1, 0.44]} to={[-0.68, 0.55, 1.48]} matProps={matProps} />
        <RollBar from={[0.58, 1.1, 0.44]} to={[0.68, 0.55, 1.48]} matProps={matProps} />
        {/* Iconic rear X-brace */}
        <RollBar from={[-0.56, 1.06, 0.44]} to={[0.64, 0.58, 1.38]} radius={0.04} matProps={matProps} />
        <RollBar from={[0.56, 1.06, 0.44]} to={[-0.64, 0.58, 1.38]} radius={0.04} matProps={matProps} />

        {/* Exposed Rear Engine Block & Red Valve Covers */}
        <mesh position={[0, 0.52, 1.18]} castShadow>
          <boxGeometry args={[0.92, 0.44, 0.92]} />
          <meshStandardMaterial color="#44403C" metalness={0.55} roughness={0.5} {...matProps} />
        </mesh>
        <mesh position={[-0.36, 0.72, 1.08]}>
          <boxGeometry args={[0.22, 0.14, 0.62]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} {...matProps} />
        </mesh>
        <mesh position={[0.36, 0.72, 1.08]}>
          <boxGeometry args={[0.22, 0.14, 0.62]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} {...matProps} />
        </mesh>

        {/* Twin Big Rear Exhaust / Thruster Cannons with Glowing Nozzles */}
        {[-0.34, 0.34].map((ex, idx) => (
          <group key={idx} position={[ex, 0.54, 1.62]} rotation={[Math.PI / 2 - 0.14, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.17, 0.19, 0.68, 12]} />
              <meshStandardMaterial color="#52525B" metalness={0.7} roughness={0.35} {...matProps} />
            </mesh>
            <mesh position={[0, 0.345, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
              <meshBasicMaterial color="#EF4444" />
            </mesh>
          </group>
        ))}

        {/* Rear Tubular Crash Bumper Cage */}
        <RollBar from={[-0.78, 0.44, 1.88]} to={[0.78, 0.44, 1.88]} radius={0.048} matProps={matProps} />
        <RollBar from={[-0.7, 0.12, 1.88]} to={[0.7, 0.12, 1.88]} radius={0.045} matProps={matProps} />
        <RollBar from={[-0.78, 0.44, 1.88]} to={[-0.7, 0.12, 1.88]} radius={0.045} matProps={matProps} />
        <RollBar from={[0.78, 0.44, 1.88]} to={[0.7, 0.12, 1.88]} radius={0.045} matProps={matProps} />
        <RollBar from={[-0.35, 0.44, 1.88]} to={[-0.35, 0.12, 1.88]} radius={0.038} matProps={matProps} />
        <RollBar from={[0.35, 0.44, 1.88]} to={[0.35, 0.12, 1.88]} radius={0.038} matProps={matProps} />

        {/* Square Amber/Orange Taillights */}
        <mesh position={[-0.68, 0.36, 1.93]}>
          <boxGeometry args={[0.2, 0.18, 0.06]} />
          <meshBasicMaterial color="#F97316" />
        </mesh>
        <mesh position={[0.68, 0.36, 1.93]}>
          <boxGeometry args={[0.2, 0.18, 0.06]} />
          <meshBasicMaterial color="#F97316" />
        </mesh>

        {/* High-Mounted Rear Wing with Angled Struts & Endplates */}
        <mesh position={[-0.44, 0.86, 1.56]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.44, 0.16]} />
          <meshStandardMaterial color={accentColor} roughness={0.75} {...matProps} />
        </mesh>
        <mesh position={[0.44, 0.86, 1.56]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.44, 0.16]} />
          <meshStandardMaterial color={accentColor} roughness={0.75} {...matProps} />
        </mesh>
        <mesh position={[0, 1.08, 1.62]} rotation={[0.1, 0, 0]} castShadow>
          <boxGeometry args={[1.92, 0.08, 0.42]} />
          <meshStandardMaterial color={bodyColor} roughness={0.68} {...matProps} />
        </mesh>
        {/* Wing side endplates */}
        <mesh position={[-0.96, 1.06, 1.62]} castShadow>
          <boxGeometry args={[0.07, 0.3, 0.48]} />
          <meshStandardMaterial color={accentColor} roughness={0.7} {...matProps} />
        </mesh>
        <mesh position={[0.96, 1.06, 1.62]} castShadow>
          <boxGeometry args={[0.07, 0.3, 0.48]} />
          <meshStandardMaterial color={accentColor} roughness={0.7} {...matProps} />
        </mesh>

        {/* Front Bull Bar & Round Buggy Headlights */}
        <RollBar from={[-0.7, 0.24, -1.96]} to={[0.7, 0.24, -1.96]} radius={0.048} matProps={matProps} />
        <mesh position={[-0.58, 0.48, -1.82]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.16, 10]} />
          <meshStandardMaterial color="#272422" roughness={0.8} {...matProps} />
        </mesh>
        <mesh position={[-0.58, 0.48, -1.91]}>
          <circleGeometry args={[0.11, 10]} />
          <meshBasicMaterial color="#FFFBEB" />
        </mesh>
        <mesh position={[0.58, 0.48, -1.82]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.16, 10]} />
          <meshStandardMaterial color="#272422" roughness={0.8} {...matProps} />
        </mesh>
        <mesh position={[0.58, 0.48, -1.91]}>
          <circleGeometry args={[0.11, 10]} />
          <meshBasicMaterial color="#FFFBEB" />
        </mesh>

        {/* Animated Nitro Jet Flames + Underglow + Slipstream Streaks (Shift active) */}
        <group ref={boostGlowRef} visible={false}>
          <group ref={leftFlameRef} position={[-0.34, 0.56, 2.02]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh position={[0, 0.62, 0]}>
              <coneGeometry args={[0.22, 1.45, 8]} />
              <meshBasicMaterial color="#0EA5E9" transparent opacity={0.88} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[0.11, 0.85, 8]} />
              <meshBasicMaterial color="#E0F2FE" />
            </mesh>
          </group>

          <group ref={rightFlameRef} position={[0.34, 0.56, 2.02]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh position={[0, 0.62, 0]}>
              <coneGeometry args={[0.22, 1.45, 8]} />
              <meshBasicMaterial color="#0EA5E9" transparent opacity={0.88} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <coneGeometry args={[0.11, 0.85, 8]} />
              <meshBasicMaterial color="#E0F2FE" />
            </mesh>
          </group>

          <mesh
            ref={underglowRef}
            position={[0, -0.39, 0.1]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[2.9, 5.0]} />
            <meshBasicMaterial
              color="#38BDF8"
              transparent
              opacity={0.34}
              depthWrite={false}
            />
          </mesh>

          {[
            [-1.45, 0.45],
            [1.45, 0.45],
            [-0.95, 1.25],
            [0.95, 1.25],
          ].map(([sx, sy], idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                streakRefs.current[idx] = el
              }}
              position={[sx, sy, 0]}
            >
              <boxGeometry args={[0.05, 0.05, 1.5]} />
              <meshBasicMaterial color="#7DD3FC" transparent opacity={0.85} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
