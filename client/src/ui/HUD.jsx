import { useMobileUI } from '../game/touchInput'
import { useGameStore } from '../state/store'
import { sound } from '../audio/sound'
import Minimap from './Minimap'
import TouchControls from './TouchControls'
import { COLORS, secondaryBtn } from './styles'

const mobileIconBtnStyle = {
  width: 38,
  height: 38,
  borderRadius: 10,
  border: '1.5px solid rgba(239, 232, 216, 0.45)',
  background: 'rgba(26, 23, 21, 0.62)',
  backdropFilter: 'blur(6px)',
  WebkitBackdropFilter: 'blur(6px)',
  color: '#F5EFE6',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  cursor: 'pointer',
  touchAction: 'manipulation',
  WebkitTapHighlightColor: 'transparent',
  boxShadow: '0 3px 10px rgba(0, 0, 0, 0.28)',
}

function OffTrackBanner({ offTrackEl, topOffset }) {
  return (
    <div
      ref={offTrackEl}
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        top: topOffset,
        left: '50%',
        transform: 'translateX(-50%)',
        maxWidth: 'min(88vw, 350px)',
        padding: '7px 15px 8px',
        borderRadius: 9,
        background: 'rgba(24, 18, 15, 0.88)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        border: '2px solid #F59E0B',
        textAlign: 'center',
        opacity: 0,
        visibility: 'hidden',
        transition: 'opacity 140ms ease, visibility 140ms ease',
        animation: 'wr-offtrack-pulse 1.25s ease-in-out infinite',
        pointerEvents: 'none',
        zIndex: 17,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          color: '#FEF08A',
          fontSize: 'clamp(13px, 3.3vmin, 16px)',
          fontWeight: 900,
          letterSpacing: 1.2,
          textTransform: 'uppercase',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.75)',
          whiteSpace: 'nowrap',
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="#F59E0B"
          stroke="#1A1715"
          strokeWidth="2"
          strokeLinejoin="round"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span>GET BACK ON TRACK!</span>
      </div>
      <div
        style={{
          marginTop: 2,
          color: '#F5EFE6',
          fontSize: 'clamp(10.5px, 2.5vmin, 12px)',
          fontWeight: 700,
          letterSpacing: 0.2,
          opacity: 0.94,
        }}
      >
        Return to the track to drive at full speed
      </div>
    </div>
  )
}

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
  offTrackEl,
}) {
  const gameState = useGameStore((s) => s.gameState)
  const countdownValue = useGameStore((s) => s.countdownValue)
  const seed = useGameStore((s) => s.seed)
  const muted = useGameStore((s) => s.muted)
  const opponentLeftNotice = useGameStore((s) => s.opponentLeftNotice)
  const pauseRace = useGameStore((s) => s.pauseRace)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const { isMobile, isNarrow } = useMobileUI()

  const offTrackTop = opponentLeftNotice
    ? 60
    : isMobile && isNarrow
      ? 'calc(env(safe-area-inset-top, 0px) + 74px)'
      : 'max(calc(env(safe-area-inset-top, 0px) + 12px), clamp(14px, 3vh, 24px))'

  if (isMobile) {
    return (
      <>
        {/* Top-Left Mobile HUD: Pause/Audio Icons + Floating Lap & Timer */}
        <div
          style={{
            position: 'absolute',
            top: 'max(calc(env(safe-area-inset-top, 0px) + 10px), clamp(12px, 2.8vh, 24px))',
            left: 'max(calc(env(safe-area-inset-left, 0px) + 14px), clamp(16px, 3.8vw, 48px))',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            zIndex: 15,
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            {gameState === 'playing' && (
              <button
                type="button"
                aria-label="Pause Race"
                onClick={pauseRace}
                style={mobileIconBtnStyle}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              </button>
            )}
            <button
              type="button"
              aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
              onClick={() => {
                sound.unlock()
                toggleMute()
              }}
              style={mobileIconBtnStyle}
            >
              {muted ? (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#FCA5A5"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          </div>

          <div
            style={{
              padding: '5px 11px 7px',
              borderRadius: 10,
              background: 'rgba(26, 23, 21, 0.56)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '1.5px solid rgba(239, 232, 216, 0.35)',
              color: '#F5EFE6',
              minWidth: 'clamp(102px, 22vw, 136px)',
              pointerEvents: 'none',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.28)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 'clamp(11px, 2.7vmin, 13px)',
                fontWeight: 800,
                letterSpacing: 0.8,
                color: '#E7DAC2',
              }}
            >
              <span>LAP</span>
              <span
                ref={lapEl}
                style={{
                  fontSize: 'clamp(13px, 3.3vmin, 15px)',
                  fontWeight: 900,
                  color: '#FFFFFF',
                }}
              >
                1 / {totalLaps}
              </span>
            </div>

            <div
              ref={timeEl}
              style={{
                fontFamily: 'ui-monospace, Consolas, monospace',
                fontSize: 'clamp(15px, 3.8vmin, 18px)',
                fontWeight: 900,
                color: '#FFFFFF',
                letterSpacing: 0.3,
                marginTop: 1,
                marginBottom: 4,
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.6)',
              }}
            >
              0.00 s
            </div>

            <div
              style={{
                height: 4,
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.18)',
                overflow: 'hidden',
              }}
            >
              <div
                ref={progressBarEl}
                style={{
                  width: '0%',
                  height: '100%',
                  background: '#F97316',
                }}
              />
            </div>
          </div>
        </div>

        {/* Top-Center: Off-Track Warning */}
        <OffTrackBanner offTrackEl={offTrackEl} topOffset={offTrackTop} />

        {/* Top-Right Mobile HUD: Rank & Speed + Compact Minimap */}
        <div
          style={{
            position: 'absolute',
            top: 'max(calc(env(safe-area-inset-top, 0px) + 10px), clamp(12px, 2.8vh, 24px))',
            right: 'max(calc(env(safe-area-inset-right, 0px) + 14px), clamp(16px, 3.8vw, 48px))',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            pointerEvents: 'none',
            zIndex: 12,
          }}
        >
          <div
            style={{
              padding: '6px 11px',
              borderRadius: 10,
              background: 'rgba(26, 23, 21, 0.56)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              border: '1.5px solid rgba(239, 232, 216, 0.35)',
              textAlign: 'right',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.28)',
            }}
          >
            <div
              ref={rankEl}
              style={{
                fontSize: 'clamp(14px, 3.6vmin, 18px)',
                fontWeight: 900,
                color: '#FDBA74',
                letterSpacing: 0.5,
                lineHeight: 1.15,
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.65)',
              }}
            >
              1st / 3
            </div>
            <div
              ref={speedEl}
              style={{
                fontFamily: 'ui-monospace, Consolas, monospace',
                fontSize: 'clamp(15px, 3.9vmin, 20px)',
                fontWeight: 900,
                color: '#FFFFFF',
                marginTop: 2,
                whiteSpace: 'nowrap',
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.65)',
              }}
            >
              0 km/h
            </div>
          </div>

          <Minimap
            track={track}
            carRef={carRef}
            ghostPositionsRef={ghostPositionsRef}
            mobile
          />
        </div>

        {/* Ergonomic Mobile Touch Controls */}
        <TouchControls nitroBarEl={nitroBarEl} nitroLabelEl={nitroLabelEl} />

        {/* Drift Charge Pill */}
        <div
          ref={driftBadgeEl}
          style={{
            position: 'absolute',
            bottom: 'clamp(28px, 8vmin, 56px)',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 12px',
            borderRadius: 6,
            background: 'rgba(53, 34, 25, 0.9)',
            border: '1.5px solid #FDE68A',
            color: '#FDE68A',
            fontSize: 11,
            fontWeight: 900,
            letterSpacing: 1.2,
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
                fontSize:
                  countdownValue === 'GO!'
                    ? 'clamp(64px, 19vmin, 94px)'
                    : 'clamp(72px, 22vmin, 112px)',
                fontWeight: 900,
                color:
                  countdownValue === 'GO!' ? COLORS.nitroBright : COLORS.paper,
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

      {/* Top-Center: Off-Track Warning */}
      <OffTrackBanner offTrackEl={offTrackEl} topOffset={offTrackTop} />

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
          bottom: 18,
          right: 18,
          padding: '11px 15px',
          borderRadius: 4,
          background: COLORS.paperSoft,
          border: `2px solid ${COLORS.ink}`,
          boxShadow: `3px 3px 0 ${COLORS.ink}`,
          color: COLORS.ink,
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

      {/* Bottom-Left: Desktop Controls Reminder */}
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
