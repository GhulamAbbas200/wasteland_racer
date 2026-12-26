import { useState } from 'react'
import { useGameStore } from '../state/store'
import {
  COLORS,
  cardStyle,
  dangerBtn,
  overlayBackdrop,
  primaryBtn,
  secondaryBtn,
} from './styles'

const CONTROLS = [
  ['W / ↑', 'Accelerate'],
  ['S / ↓', 'Brake / Reverse'],
  ['A / D or ← / →', 'Steer Left / Right'],
  ['Space + Steer', 'Drift corners to charge Nitro'],
  ['Shift', 'Activate Nitro Boost (requires ≥ 25% nitro)'],
  ['Q', 'Look Back (hold to check opponents behind you)'],
  ['Esc or P', 'Pause / Resume'],
  ['M', 'Mute / Unmute Audio'],
  ['R', 'Quick Restart (Solo)'],
]

export default function Help() {
  const setShowHelp = useGameStore((s) => s.setShowHelp)
  const resetSettings = useGameStore((s) => s.resetSettings)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  const handleConfirmReset = () => {
    resetSettings()
    setConfirmReset(false)
    setResetDone(true)
  }

  return (
    <div style={{ ...overlayBackdrop, zIndex: 30 }}>
      <div style={{ ...cardStyle, maxWidth: 470 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 900, letterSpacing: 1 }}>
          HOW TO PLAY
        </h2>
        <p
          style={{
            margin: '0 0 14px',
            fontSize: 13,
            color: COLORS.inkMuted,
            lineHeight: 1.5,
          }}
        >
          Complete your chosen laps around the desert circuit back to the Finish
          Tower as fast as possible. Stay on the tarmac for top speed—sand slows
          you down. Drift corners (<strong>Space</strong>) or collect glowing
          blue canisters to fill your Nitro tank (≥ 25%), then hold{' '}
          <strong>Shift</strong> to boost! Both <strong>WASD</strong> and{' '}
          <strong>Arrow Keys</strong> work automatically.
        </p>

        <div
          style={{
            border: `2px solid ${COLORS.ink}`,
            borderRadius: 3,
            overflow: 'hidden',
            marginBottom: 14,
          }}
        >
          {CONTROLS.map(([keys, desc], idx) => (
            <div
              key={keys}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                padding: '7px 12px',
                fontSize: 12.5,
                borderTop: idx > 0 ? `1px solid ${COLORS.ink}` : 'none',
                background: idx % 2 === 0 ? COLORS.white : COLORS.paperDark,
              }}
            >
              <strong style={{ color: COLORS.rust, whiteSpace: 'nowrap' }}>
                {keys}
              </strong>
              <span style={{ color: COLORS.ink, textAlign: 'right', fontWeight: 600 }}>
                {desc}
              </span>
            </div>
          ))}
        </div>

        {/* Reset Settings & Saved Times */}
        <div style={{ marginBottom: 14 }}>
          {resetDone ? (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: 3,
                background: '#DCFCE7',
                border: `2px solid ${COLORS.success}`,
                color: COLORS.success,
                fontSize: 12,
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              Settings, driver name, and saved personal bests have been reset.
            </div>
          ) : !confirmReset ? (
            <button
              type="button"
              className="wr-btn"
              onClick={() => setConfirmReset(true)}
              style={{ ...secondaryBtn, width: '100%', fontSize: 12, padding: '8px 12px' }}
            >
              Reset Settings &amp; Saved Best Times
            </button>
          ) : (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 3,
                background: '#FEE2E2',
                border: `2px solid ${COLORS.danger}`,
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.danger, marginBottom: 8 }}>
                Clear saved name, audio preference, and personal bests?
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => setConfirmReset(false)}
                  style={{ ...secondaryBtn, flex: 1, padding: '7px 10px', fontSize: 12 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={handleConfirmReset}
                  style={{ ...dangerBtn, flex: 1, padding: '7px 10px', fontSize: 12 }}
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="wr-btn"
          onClick={() => setShowHelp(false)}
          style={primaryBtn}
        >
          Got It
        </button>
      </div>
    </div>
  )
}
