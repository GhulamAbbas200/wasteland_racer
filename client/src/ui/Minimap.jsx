import { useEffect, useMemo, useRef } from 'react'
import { remoteCarState } from '../net/socket'
import { useGameStore } from '../state/store'
import { COLORS } from './styles'

const SIZE = 152
const PAD = 16

/**
 * Lightweight 2D SVG circuit minimap.
 * Draws the closed-loop track once per seed and updates racer dots directly
 * on SVG circle refs via requestAnimationFrame (zero React re-renders).
 */
export default function Minimap({
  track,
  carRef,
  ghostPositionsRef,
  mobile = false,
}) {
  const mode = useGameStore((s) => s.mode)
  const activeGhosts = useGameStore((s) => s.activeGhosts)
  const roomPlayers = useGameStore((s) => s.roomPlayers)
  const mySocketId = useGameStore((s) => s.mySocketId)

  const playerDotRef = useRef(null)
  const oppDotRef = useRef(null)
  const ghostDotRefs = useRef([])

  const mapData = useMemo(() => {
    let minX = Infinity
    let maxX = -Infinity
    let minZ = Infinity
    let maxZ = -Infinity

    for (const p of track.points) {
      if (p.x < minX) minX = p.x
      if (p.x > maxX) maxX = p.x
      if (p.z < minZ) minZ = p.z
      if (p.z > maxZ) maxZ = p.z
    }

    const spanX = Math.max(1, maxX - minX)
    const spanZ = Math.max(1, maxZ - minZ)
    const inner = SIZE - PAD * 2
    const scale = inner / Math.max(spanX, spanZ)
    const offsetX = PAD + (inner - spanX * scale) * 0.5
    const offsetY = PAD + (inner - spanZ * scale) * 0.5

    const project = (x, z) => ({
      sx: offsetX + (x - minX) * scale,
      sy: offsetY + (z - minZ) * scale,
    })

    const polygonPoints = track.points
      .map((p) => {
        const { sx, sy } = project(p.x, p.z)
        return `${sx.toFixed(1)},${sy.toFixed(1)}`
      })
      .join(' ')

    const start = track.start
    const sLeft = project(start.x - start.nx * 14, start.z - start.nz * 14)
    const sRight = project(start.x + start.nx * 14, start.z + start.nz * 14)

    return { project, polygonPoints, sLeft, sRight }
  }, [track])

  const opponent = roomPlayers.find((p) => p.id !== mySocketId)
  const oppSlot = opponent ? opponent.slot : 1

  useEffect(() => {
    let rafId = 0
    const { project } = mapData

    const tick = () => {
      if (playerDotRef.current && carRef?.current) {
        const { sx, sy } = project(carRef.current.x, carRef.current.z)
        playerDotRef.current.setAttribute('cx', sx.toFixed(1))
        playerDotRef.current.setAttribute('cy', sy.toFixed(1))
      }

      if (mode === 'multiplayer' && oppDotRef.current) {
        const ox = remoteCarState.active
          ? remoteCarState.x
          : track.start.x + track.start.nx * (oppSlot === 0 ? -2.6 : 2.6)
        const oz = remoteCarState.active
          ? remoteCarState.z
          : track.start.z + track.start.nz * (oppSlot === 0 ? -2.6 : 2.6)
        const { sx, sy } = project(ox, oz)
        oppDotRef.current.setAttribute('cx', sx.toFixed(1))
        oppDotRef.current.setAttribute('cy', sy.toFixed(1))
      }

      if (mode === 'solo' && ghostPositionsRef?.current) {
        const positions = ghostPositionsRef.current
        for (let i = 0; i < activeGhosts.length; i++) {
          const dot = ghostDotRefs.current[i]
          const pos = positions[i]
          if (!dot || !pos) continue
          const { sx, sy } = project(pos.x, pos.z)
          dot.setAttribute('cx', sx.toFixed(1))
          dot.setAttribute('cy', sy.toFixed(1))
        }
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [activeGhosts.length, carRef, ghostPositionsRef, mapData, mode, oppSlot, track])

  return (
    <div
      style={
        mobile
          ? {
              position: 'relative',
              width: 'clamp(72px, 18.5vmin, 96px)',
              height: 'clamp(72px, 18.5vmin, 96px)',
              flexShrink: 0,
              borderRadius: 10,
              background: 'rgba(26, 23, 21, 0.56)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '1.5px solid rgba(239, 232, 216, 0.42)',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
              pointerEvents: 'none',
              overflow: 'hidden',
            }
          : {
              position: 'absolute',
              top: 56,
              right: 16,
              width: SIZE,
              height: SIZE,
              borderRadius: 4,
              background: COLORS.paperSoft,
              border: `2px solid ${COLORS.ink}`,
              boxShadow: `3px 3px 0 ${COLORS.ink}`,
              pointerEvents: 'none',
              zIndex: 10,
              overflow: 'hidden',
            }
      }
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ display: 'block' }}
      >
        {/* Track outer casing */}
        <polygon
          points={mapData.polygonPoints}
          fill="none"
          stroke={mobile ? 'rgba(12, 10, 9, 0.85)' : COLORS.ink}
          strokeWidth={mobile ? '10' : '8'}
          strokeLinejoin="round"
        />
        {/* Track road line */}
        <polygon
          points={mapData.polygonPoints}
          fill="none"
          stroke={mobile ? '#EFE8D8' : '#C2B5A3'}
          strokeWidth={mobile ? '5.2' : '4'}
          strokeLinejoin="round"
        />
        {/* Start / Finish line tick */}
        <line
          x1={mapData.sLeft.sx}
          y1={mapData.sLeft.sy}
          x2={mapData.sRight.sx}
          y2={mapData.sRight.sy}
          stroke={mobile ? '#F97316' : COLORS.rust}
          strokeWidth={mobile ? '4.5' : '3.5'}
          strokeLinecap="round"
        />

        {/* Solo Ghost dots */}
        {mode === 'solo' &&
          activeGhosts.map((g, idx) => (
            <circle
              key={g.id}
              ref={(el) => {
                ghostDotRefs.current[idx] = el
              }}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={mobile ? '5.2' : '4.2'}
              fill={g.bodyColor}
              stroke="#1c1917"
              strokeWidth="1.2"
            />
          ))}

        {/* 1v1 Opponent dot */}
        {mode === 'multiplayer' && opponent && (
          <circle
            ref={oppDotRef}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={mobile ? '5.8' : '4.6'}
            fill="#3B82F6"
            stroke="#F8FAFC"
            strokeWidth="1.3"
          />
        )}

        {/* Player dot (always on top) */}
        <circle
          ref={playerDotRef}
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={mobile ? '6.5' : '5.2'}
          fill="#F97316"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  )
}
