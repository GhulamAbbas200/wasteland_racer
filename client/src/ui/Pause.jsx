import { useState } from 'react'
import { sound } from '../audio/sound'
import { leaveRoom } from '../net/socket'
import { useGameStore } from '../state/store'
import {
  THEME,
  cardStyle,
  dangerBtn,
  overlayBackdrop,
  primaryBtn,
  secondaryBtn,
  whiteBtn,
} from './styles'

export default function Pause() {
  const mode = useGameStore((s) => s.mode)
  const muted = useGameStore((s) => s.muted)
  const resumeRace = useGameStore((s) => s.resumeRace)
  const restartRace = useGameStore((s) => s.restartRace)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const setShowHelp = useGameStore((s) => s.setShowHelp)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  const [confirmQuit, setConfirmQuit] = useState(false)

  return (
    <div style={overlayBackdrop}>
      <div style={{ ...cardStyle, maxWidth: 'min(92vw, 500px)', textAlign: 'center' }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 2.2,
            color: THEME.rustBright,
            textTransform: 'uppercase',
          }}
        >
          Race Menu
        </div>
        <h2
          style={{
            margin: '4px 0 10px',
            fontSize: 32,
            fontWeight: 900,
            letterSpacing: 1.4,
          }}
        >
          PAUSED
        </h2>

        {mode === 'multiplayer' ? (
          <div
            style={{
              margin: '0 0 20px',
              padding: '11px 14px',
              borderRadius: 5,
              background: 'rgba(245, 158, 11, 0.16)',
              border: `1.5px solid ${THEME.amber}`,
              color: THEME.amberSoft,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            Online race continues while paused.
          </div>
        ) : (
          <div style={{ fontSize: 14.5, color: THEME.textMuted, marginBottom: 20 }}>
            Press <strong style={{ color: THEME.text }}>Esc</strong> or tap Resume
            to continue racing.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            type="button"
            className="wr-btn"
            onClick={resumeRace}
            style={primaryBtn}
          >
            Resume Race
          </button>

          {mode === 'solo' && (
            <button
              type="button"
              className="wr-btn"
              onClick={() => {
                sound.unlock()
                restartRace()
              }}
              style={whiteBtn}
            >
              Restart Race
            </button>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              type="button"
              className="wr-btn"
              onClick={() => {
                sound.unlock()
                toggleMute()
              }}
              style={{ ...secondaryBtn, flex: 1, padding: '12px 14px' }}
            >
              Audio: {muted ? 'Muted' : 'On'}
            </button>

            <button
              type="button"
              className="wr-btn"
              onClick={() => setShowHelp(true)}
              style={{ ...secondaryBtn, flex: 1, padding: '12px 14px' }}
            >
              Tutorial
            </button>
          </div>

          {!confirmQuit ? (
            <button
              type="button"
              className="wr-btn"
              onClick={() => setConfirmQuit(true)}
              style={dangerBtn}
            >
              Quit to Menu
            </button>
          ) : (
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 5,
                background: 'rgba(220, 38, 38, 0.15)',
                border: `1.5px solid ${THEME.danger}`,
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  marginBottom: 11,
                  color: THEME.dangerSoft,
                }}
              >
                Abandon this race and return to Home?
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => setConfirmQuit(false)}
                  style={{ ...secondaryBtn, flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => {
                    if (mode === 'multiplayer') leaveRoom()
                    returnToMenu('home')
                  }}
                  style={{ ...dangerBtn, flex: 1 }}
                >
                  Confirm Quit
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
