import { useMemo } from 'react'
import { isTouchDevice } from '../game/touchInput'
import { useGameStore } from '../state/store'
import { sound } from '../audio/sound'
import Minimap from './Minimap'
import TouchControls from './TouchControls'
import { COLORS, secondaryBtn } from './styles'

export default function HUD({
  track,
  carRef,
  ghostPositionsRef,
  trackLength,
  totalLaps,
  speedEl,
  lapEl,
  rankEl,
  progressEl,
  progressBarEl,
  surfaceEl,
  timeEl,
  nitroBarEl,
  nitroLabelEl,
  driftBadgeEl,
}) {
  const gameState = useGameStore((s) => s.gameState)
  const countdownValue = useGameStore((s) => s.countdownValue)
  const seed = useGameStore((s) => s.seed)
  const muted = useGameStore((s) => s.muted)
  const pauseRace = useGameStore((s) => s.pauseRace)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const isTouch = useMemo(() => isTouchDevice(), [])

  return (
    <>
      {/* Top-Left: Lap, Rank, Time, Progress, Surface */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          padding: '11px 14px',
          borderRadius: 4,
          background: COLORS.paperSoft,
          border: `2px solid ${COLORS.ink}`,
          boxShadow: `3px 3px 0 ${COLORS.ink}`,
          color: COLORS.ink,
          fontSize: 13,
          minWidth: 245,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            gap: 12,
            marginBottom: 6,
          }}
        >
          <span style={{ fontSize: 15, fontWeight: 900 }}>
            LAP <span ref={lapEl}>1 / {totalLaps}</span>
          </span>
          <span
            ref={rankEl}
            style={{
              fontSize: 12.5,
              fontWeight: 900,
              color: COLORS.rust,
              letterSpacing: 0.4,
            }}
          >
            1st / 3
          </span>
          <span
            ref={timeEl}
            style={{
              fontFamily: 'ui-monospace, Consolas, monospace',
              fontSize: 14,
              fontWeight: 800,
              color: COLORS.ink,
            }}
          >
            0.00 s
          </span>
        </div>

        {/* Race progress bar */}
        <div
          style={{
            height: 8,
            borderRadius: 2,
            background: COLORS.paperDark,
            border: `1.5px solid ${COLORS.ink}`,
            overflow: 'hidden',
            marginBottom: 6,
          }}
        >
          <div
            ref={progressBarEl}
            style={{
              width: '0%',
              height: '100%',
              background: COLORS.rust,
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11.5,
            fontWeight: 700,
            color: COLORS.inkMuted,
          }}
        >
          <span ref={progressEl}>0% (0 / {trackLength} m)</span>
          <strong ref={surfaceEl} style={{ color: COLORS.success }}>
            ROAD
          </strong>
        </div>

        <div style={{ fontSize: 10.5, fontWeight: 700, color: COLORS.inkMuted, marginTop: 3 }}>
          CIRCUIT: {seed}
        </div>
      </div>

      {/* Top-Right: Mute & Pause Controls */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          display: 'flex',
          gap: 8,
          zIndex: 15,
        }}
      >
        <button
          type="button"
          className="wr-btn"
          onClick={() => {
            sound.unlock()
            toggleMute()
          }}
          style={{
            ...secondaryBtn,
            background: COLORS.paperSoft,
            padding: '7px 11px',
            fontSize: 11.5,
          }}
        >
          {muted ? 'Unmute (M)' : 'Mute (M)'}
        </button>
        {gameState === 'playing' && (
          <button
            type="button"
            className="wr-btn"
            onClick={pauseRace}
            style={{
              ...secondaryBtn,
              background: COLORS.paperSoft,
              padding: '7px 11px',
              fontSize: 11.5,
            }}
          >
            Pause (Esc)
          </button>
        )}
      </div>

      {/* Top-Right: 2D Circuit Minimap */}
      <Minimap
        track={track}
        carRef={carRef}
        ghostPositionsRef={ghostPositionsRef}
      />

      {/* Bottom-Right: Speedometer & Nitro Gauge */}
      <div
        style={{
          position: 'absolute',
          bottom: isTouch ? 142 : 18,
          right: isTouch ? 14 : 18,
          padding: isTouch ? '8px 11px' : '11px 15px',
          borderRadius: 4,
          background: COLORS.paperSoft,
          border: `2px solid ${COLORS.ink}`,
          boxShadow: `3px 3px 0 ${COLORS.ink}`,
          color: COLORS.ink,
          minWidth: isTouch ? 195 : 245,
          pointerEvents: 'none',
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 7,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1.1,
              color: COLORS.inkMuted,
            }}
          >
            SPEED
          </span>
          <span
            ref={speedEl}
            style={{
              fontSize: 26,
              fontWeight: 900,
              fontFamily: 'ui-monospace, Consolas, monospace',
            }}
          >
            0 km/h
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10.5,
            fontWeight: 800,
            marginBottom: 4,
          }}
        >
          <span>NITRO</span>
          <span ref={nitroLabelEl} style={{ color: COLORS.inkMuted }}>
            COLLECT NITRO (0%)
          </span>
        </div>
        <div
          style={{
            position: 'relative',
            height: 12,
            borderRadius: 2,
            background: COLORS.paperDark,
            border: `1.5px solid ${COLORS.ink}`,
            overflow: 'hidden',
          }}
        >
          <div
            ref={nitroBarEl}
            style={{
              width: '0%',
              height: '100%',
              background: '#64748B',
              transition: 'background-color 120ms linear',
            }}
          />
          {/* 25% activation threshold marker */}
          <div
            style={{
              position: 'absolute',
              left: '25%',
              top: 0,
              bottom: 0,
              width: 2,
              background: COLORS.ink,
            }}
          />
        </div>
      </div>

      {/* Bottom-Left: Desktop Controls Reminder OR Mobile Touch Controls */}
      {isTouch ? (
        <TouchControls />
      ) : (
        <div
          style={{
            position: 'absolute',
            bottom: 18,
            left: 16,
            padding: '7px 12px',
            borderRadius: 4,
            background: COLORS.paperSoft,
            border: `2px solid ${COLORS.ink}`,
            boxShadow: `2px 2px 0 ${COLORS.ink}`,
            color: COLORS.ink,
            fontSize: 11.5,
            fontWeight: 600,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          <strong>W/↑</strong> Gas · <strong>S/↓</strong> Brake ·{' '}
          <strong>A/D</strong> Steer · <strong>Space</strong> Drift ·{' '}
          <strong>Shift</strong> Nitro · <strong>Q</strong> Look Back ·{' '}
          <strong>R</strong> Restart
        </div>
      )}

      {/* Drift Charge Pill */}
      <div
        ref={driftBadgeEl}
        style={{
          position: 'absolute',
          bottom: 72,
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '6px 14px',
          borderRadius: 3,
          background: COLORS.espresso,
          border: `2px solid ${COLORS.ink}`,
          boxShadow: `3px 3px 0 ${COLORS.ink}`,
          color: '#FDE68A',
          fontSize: 12,
          fontWeight: 900,
          letterSpacing: 1.4,
          opacity: 0,
          transition: 'opacity 120ms ease',
          pointerEvents: 'none',
          zIndex: 12,
        }}
      >
        DRIFT +NITRO
      </div>

      {/* Countdown Overlay */}
      {countdownValue !== null && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 18,
          }}
        >
          <div
            style={{
              fontSize: countdownValue === 'GO!' ? 94 : 112,
              fontWeight: 900,
              color: countdownValue === 'GO!' ? COLORS.nitroBright : COLORS.paper,
              textShadow: `4px 4px 0 ${COLORS.ink}, 0 8px 24px rgba(0,0,0,0.45)`,
              letterSpacing: 3,
            }}
          >
            {countdownValue}
          </div>
        </div>
      )}
    </>
  )
}
