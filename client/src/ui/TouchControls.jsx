import { useEffect } from 'react'
import { sound } from '../audio/sound'
import { resetTouchInput, touchInput } from '../game/touchInput'
import { useGameStore } from '../state/store'
import { COLORS } from './styles'

function TouchButton({ action, label, style }) {
  const press = (e) => {
    e.preventDefault()
    sound.unlock()
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // Ignore capture errors on synthetic events
      }
    }
    touchInput[action] = true
  }

  const release = (e) => {
    e.preventDefault()
    touchInput[action] = false
  }

  return (
    <button
      type="button"
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        border: `2px solid ${COLORS.ink}`,
        borderRadius: 6,
        boxShadow: `3px 3px 0 ${COLORS.ink}`,
        fontWeight: 900,
        letterSpacing: 0.6,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        cursor: 'pointer',
        ...style,
      }}
    >
      {label}
    </button>
  )
}

/**
 * Multi-touch on-screen driving controls shown only on touch devices during gameplay.
 */
export default function TouchControls() {
  const gameState = useGameStore((s) => s.gameState)

  useEffect(() => {
    if (gameState !== 'playing') {
      resetTouchInput()
    }
    return () => resetTouchInput()
  }, [gameState])

  if (gameState !== 'playing') return null

  return (
    <>
      {/* Bottom-Left: Steering Pad */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          left: 14,
          display: 'flex',
          gap: 10,
          zIndex: 16,
          touchAction: 'none',
        }}
      >
        <TouchButton
          action="left"
          label="◀"
          style={{
            width: 68,
            height: 62,
            background: COLORS.paperSoft,
            color: COLORS.ink,
            fontSize: 22,
          }}
        />
        <TouchButton
          action="right"
          label="▶"
          style={{
            width: 68,
            height: 62,
            background: COLORS.paperSoft,
            color: COLORS.ink,
            fontSize: 22,
          }}
        />
      </div>

      {/* Bottom-Right: Drift / Nitro + Brake / Gas */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          right: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          zIndex: 16,
          touchAction: 'none',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <TouchButton
            action="drift"
            label="DRIFT"
            style={{
              width: 70,
              height: 44,
              background: COLORS.espresso,
              color: '#FDE68A',
              fontSize: 12,
            }}
          />
          <TouchButton
            action="boost"
            label="NITRO"
            style={{
              width: 74,
              height: 44,
              background: COLORS.nitro,
              color: '#FFFFFF',
              fontSize: 12,
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <TouchButton
            action="backward"
            label="BRK"
            style={{
              width: 62,
              height: 60,
              background: COLORS.paperSoft,
              color: COLORS.ink,
              fontSize: 13,
            }}
          />
          <TouchButton
            action="forward"
            label="GAS"
            style={{
              width: 82,
              height: 60,
              background: COLORS.rust,
              color: '#FFFFFF',
              fontSize: 15,
            }}
          />
        </div>
      </div>
    </>
  )
}
