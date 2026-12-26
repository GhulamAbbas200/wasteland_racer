import { useState } from 'react'
import { leaveRoom } from '../net/socket'
import { useGameStore } from '../state/store'
import { sound } from '../audio/sound'
import {
  COLORS,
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
      <div style={{ ...cardStyle, maxWidth: 380, textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: 26, fontWeight: 900, letterSpacing: 1 }}>
          PAUSED
        </h2>
        {mode === 'multiplayer' ? (
          <div
            style={{
              margin: '0 0 16px',
              padding: '8px 10px',
              borderRadius: 3,
              background: '#FEF3C7',
              border: `2px solid ${COLORS.ink}`,
              color: COLORS.ink,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            Online race continues while paused.
          </div>
        ) : (
          <div style={{ fontSize: 13, color: COLORS.inkMuted, marginBottom: 16 }}>
            Press <strong>Esc</strong> or click Resume to continue.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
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

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="wr-btn"
              onClick={() => {
                sound.unlock()
                toggleMute()
              }}
              style={{ ...secondaryBtn, flex: 1 }}
            >
              Audio: {muted ? 'Muted' : 'On'}
            </button>

            <button
              type="button"
              className="wr-btn"
              onClick={() => setShowHelp(true)}
              style={{ ...secondaryBtn, flex: 1 }}
            >
              How to Play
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
                padding: '10px 12px',
                borderRadius: 3,
                background: '#FEE2E2',
                border: `2px solid ${COLORS.danger}`,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, color: COLORS.danger }}>
                Abandon this race and return to menu?
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => setConfirmQuit(false)}
                  style={{ ...secondaryBtn, flex: 1, padding: '8px 10px' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => {
                    if (mode === 'multiplayer') leaveRoom()
                    returnToMenu()
                  }}
                  style={{ ...dangerBtn, flex: 1, padding: '8px 10px' }}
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
