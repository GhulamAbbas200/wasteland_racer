import { useEffect, useState } from 'react'
import { useMobileUI } from '../game/touchInput'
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

function KeyBadge({ children, tone = 'default' }) {
  const palette =
    tone === 'nitro'
      ? {
          bg: 'rgba(14, 165, 233, 0.22)',
          color: '#BAE6FD',
          border: 'rgba(56, 189, 248, 0.68)',
        }
      : tone === 'warn'
        ? {
            bg: 'rgba(245, 158, 11, 0.22)',
            color: '#FEF08A',
            border: 'rgba(245, 158, 11, 0.68)',
          }
        : {
            bg: THEME.surfaceElevated,
            color: THEME.amberSoft,
            border: THEME.borderStrong,
          }

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        margin: '0 3px',
        borderRadius: 4,
        border: `1px solid ${palette.border}`,
        background: palette.bg,
        color: palette.color,
        fontSize: '0.92em',
        fontWeight: 800,
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  )
}

function SlideGraphic({ step }) {
  if (step === 0) {
    return (
      <svg
        viewBox="0 0 360 120"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <rect width="360" height="120" fill="#7C4E29" />
        {/* Subtle desert dunes */}
        <path d="M0 95 Q 45 72 95 96 Z" fill="#6D4322" />
        <path d="M250 105 Q 305 70 360 98 L360 120 L250 120 Z" fill="#6D4322" />
        {/* Shoulders & Tarmac */}
        <rect x="108" y="0" width="116" height="120" fill="#593A20" />
        <rect x="120" y="0" width="92" height="120" fill="#2A2522" />
        <line
          x1="166"
          y1="6"
          x2="166"
          y2="114"
          stroke="#C9A875"
          strokeWidth="3.2"
          strokeDasharray="12 10"
        />
        {/* Fast car on road */}
        <g transform="translate(143, 62)">
          <rect x="-11" y="-18" width="22" height="36" rx="4" fill="#C2955D" stroke="#120F0D" strokeWidth="2" />
          <rect x="-13" y="-15" width="4" height="9" rx="1" fill="#120F0D" />
          <rect x="9" y="-15" width="4" height="9" rx="1" fill="#120F0D" />
          <rect x="-13" y="6" width="4" height="10" rx="1" fill="#120F0D" />
          <rect x="9" y="6" width="4" height="10" rx="1" fill="#120F0D" />
          <path d="M0 -36 L-8 -24 H8 Z" fill="#22C55E" />
        </g>
        <rect x="22" y="18" width="74" height="25" rx="4" fill="#15803D" stroke="#120F0D" strokeWidth="1.5" />
        <text x="59" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">
          FULL SPEED
        </text>

        {/* Off-track car slowed in sand */}
        <g transform="translate(278, 74) rotate(18)">
          <rect x="-10" y="-16" width="20" height="32" rx="4" fill="#B8A382" stroke="#120F0D" strokeWidth="2" opacity="0.9" />
          <circle cx="-8" cy="19" r="4.5" fill="#D6B88D" opacity="0.82" />
          <circle cx="8" cy="20" r="5.5" fill="#D6B88D" opacity="0.72" />
        </g>
        <rect x="232" y="14" width="114" height="29" rx="4" fill="#18120F" stroke="#F59E0B" strokeWidth="2" />
        <text x="289" y="27" textAnchor="middle" fill="#FEF08A" fontSize="8.5" fontWeight="900">
          GET BACK ON TRACK!
        </text>
        <text x="289" y="37" textAnchor="middle" fill="#F5EFE6" fontSize="7" fontWeight="700">
          SAND SLOWS YOU DOWN
        </text>
      </svg>
    )
  }

  if (step === 1) {
    return (
      <svg
        viewBox="0 0 360 120"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <rect width="360" height="120" fill="#7C4E29" />
        <path
          d="M 55 126 Q 68 30 335 30"
          fill="none"
          stroke="#593A20"
          strokeWidth="70"
        />
        <path
          d="M 55 126 Q 68 30 335 30"
          fill="none"
          stroke="#2A2522"
          strokeWidth="56"
        />
        <path
          d="M 55 126 Q 68 30 335 30"
          fill="none"
          stroke="#C9A875"
          strokeWidth="2.8"
          strokeDasharray="11 9"
        />
        <path
          d="M 92 104 Q 108 62 156 48"
          fill="none"
          stroke="#14110F"
          strokeWidth="3.2"
          opacity="0.65"
        />
        <path
          d="M 106 108 Q 122 68 168 54"
          fill="none"
          stroke="#14110F"
          strokeWidth="3.2"
          opacity="0.65"
        />
        <g transform="translate(166, 48) rotate(36)">
          <circle cx="-9" cy="20" r="5.5" fill="#D6B88D" opacity="0.85" />
          <circle cx="8" cy="21" r="5" fill="#F59E0B" />
          <circle cx="2" cy="25" r="3.5" fill="#FEF08A" />
          <rect x="-11" y="-17" width="22" height="34" rx="4" fill="#C2955D" stroke="#120F0D" strokeWidth="2" />
        </g>
        <rect x="200" y="72" width="138" height="34" rx="5" fill="#1A1614" stroke="#EA580C" strokeWidth="2" />
        <text x="269" y="88" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="900">
          DRIFT +18% NITRO/s
        </text>
        <text x="269" y="99" textAnchor="middle" fill="#EFE8D8" fontSize="7.8" fontWeight="700">
          +40% SHARPER CORNERING
        </text>
      </svg>
    )
  }

  if (step === 2) {
    return (
      <svg
        viewBox="0 0 360 120"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <rect width="360" height="120" fill="#151210" />
        <ellipse cx="64" cy="68" rx="26" ry="9" fill="none" stroke="#38BDF8" strokeWidth="2.5" opacity="0.85" />
        <rect x="49" y="30" width="30" height="38" rx="5" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2" />
        <text x="64" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">
          +28%
        </text>
        <text x="64" y="95" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontWeight="800">
          CANISTER
        </text>

        <rect x="122" y="20" width="212" height="26" rx="5" fill="#0C0A09" stroke="#D4A86A" strokeWidth="1.8" />
        <rect x="124" y="22" width="146" height="22" rx="3" fill="#0EA5E9" />
        <line x1="175" y1="16" x2="175" y2="50" stroke="#FEF08A" strokeWidth="2.8" />
        <text x="175" y="13" textAnchor="middle" fill="#FEF08A" fontSize="8.5" fontWeight="900">
          25% MIN
        </text>
        <text x="252" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">
          NITRO READY!
        </text>

        <g transform="translate(244, 82)">
          <polygon points="-56,-8 -18,-13 -18,-3" fill="#38BDF8" />
          <polygon points="-40,-8 -18,-11 -18,-5" fill="#E0F2FE" />
          <polygon points="-56,8 -18,3 -18,13" fill="#38BDF8" />
          <polygon points="-40,8 -18,5 -18,11" fill="#E0F2FE" />
          <rect x="-18" y="-13" width="44" height="26" rx="4" fill="#C2955D" stroke="#EFE8D8" strokeWidth="2" />
          <text x="58" y="4" textAnchor="middle" fill="#38BDF8" fontSize="11.5" fontWeight="900">
            281+ KM/H
          </text>
        </g>
      </svg>
    )
  }

  if (step === 3) {
    return (
      <svg
        viewBox="0 0 360 120"
        preserveAspectRatio="xMidYMid slice"
        width="100%"
        height="100%"
        style={{ display: 'block' }}
      >
        <rect width="360" height="120" fill="#181412" />
        <g transform="translate(22, 4)">
          <path
            d="M 44 82 C 26 82, 26 26, 66 24 C 102 22, 92 54, 118 52 C 142 50, 136 22, 164 28 C 190 34, 186 86, 146 88 Z"
            fill="none"
            stroke="#0C0A09"
            strokeWidth="13"
            strokeLinejoin="round"
          />
          <path
            d="M 44 82 C 26 82, 26 26, 66 24 C 102 22, 92 54, 118 52 C 142 50, 136 22, 164 28 C 190 34, 186 86, 146 88 Z"
            fill="none"
            stroke="#D4A86A"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <line x1="92" y1="77" x2="92" y2="93" stroke="#EA580C" strokeWidth="4.5" />
          <circle cx="132" cy="46" r="5.5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="110" cy="51" r="6.5" fill="#F97316" stroke="#FFFFFF" strokeWidth="1.6" />
        </g>

        <rect x="244" y="18" width="92" height="26" rx="4" fill="#241E1B" stroke="#EA580C" strokeWidth="1.4" />
        <text x="290" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900">
          LAP 1 / 2
        </text>
        <rect x="244" y="50" width="92" height="24" rx="4" fill="#241E1B" stroke="rgba(212,168,106,0.38)" strokeWidth="1.3" />
        <circle cx="258" cy="62" r="4.5" fill="#F97316" />
        <text x="296" y="65" textAnchor="middle" fill="#F5EFE6" fontSize="9" fontWeight="800">
          YOU (RANK)
        </text>
        <rect x="244" y="80" width="92" height="24" rx="4" fill="#241E1B" stroke="rgba(212,168,106,0.38)" strokeWidth="1.3" />
        <circle cx="258" cy="92" r="4.5" fill="#3B82F6" />
        <text x="296" y="95" textAnchor="middle" fill="#F5EFE6" fontSize="9" fontWeight="800">
          RIVALS
        </text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 360 120"
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
      style={{ display: 'block' }}
    >
      <rect width="360" height="120" fill="#151210" />
      <rect x="16" y="14" width="102" height="92" rx="5" fill="#221C19" stroke="#EA580C" strokeWidth="1.6" />
      <rect x="26" y="24" width="82" height="18" rx="3" fill="#C84B20" />
      <text x="67" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">
        VS. GHOSTS
      </text>
      <text x="67" y="60" textAnchor="middle" fill="#F5EFE6" fontSize="9" fontWeight="800">
        Rustjaw &amp;
      </text>
      <text x="67" y="73" textAnchor="middle" fill="#A5B4FC" fontSize="9" fontWeight="900">
        The Widow
      </text>
      <text x="67" y="93" textAnchor="middle" fill="#A89B8C" fontSize="8" fontWeight="700">
        Offline 1st/3
      </text>

      <rect x="129" y="14" width="102" height="92" rx="5" fill="#221C19" stroke="#38BDF8" strokeWidth="1.6" />
      <rect x="139" y="24" width="82" height="18" rx="3" fill="#0284C7" />
      <text x="180" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">
        TIME TRIAL
      </text>
      <text x="180" y="60" textAnchor="middle" fill="#F5EFE6" fontSize="9" fontWeight="800">
        Beat Your
      </text>
      <text x="180" y="73" textAnchor="middle" fill="#38BDF8" fontSize="9" fontWeight="900">
        PB Ghost
      </text>
      <text x="180" y="93" textAnchor="middle" fill="#A89B8C" fontSize="8" fontWeight="700">
        Per Seed/Laps
      </text>

      <rect x="242" y="14" width="102" height="92" rx="5" fill="#221C19" stroke="#F59E0B" strokeWidth="1.6" />
      <rect x="252" y="24" width="82" height="18" rx="3" fill="#B45309" />
      <text x="293" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">
        1V1 ONLINE
      </text>
      <text x="293" y="60" textAnchor="middle" fill="#F5EFE6" fontSize="9" fontWeight="800">
        Share Link
      </text>
      <text x="293" y="73" textAnchor="middle" fill="#FDE68A" fontSize="9" fontWeight="900">
        ?room=CODE
      </text>
      <text x="293" y="93" textAnchor="middle" fill="#A89B8C" fontSize="8" fontWeight="700">
        Live Race
      </text>
    </svg>
  )
}

function getSlides(platform) {
  const isMob = platform === 'mobile'

  return [
    {
      tag: 'Core Driving',
      title: 'Drive Fast & Stay on the Tarmac',
      points: [
        isMob ? (
          <>
            Use left-thumb <KeyBadge>◀</KeyBadge> <KeyBadge>▶</KeyBadge> buttons to
            steer, and right-thumb <KeyBadge>GAS</KeyBadge> &amp;{' '}
            <KeyBadge>BRAKE</KeyBadge> pedals to accelerate, brake, or reverse.
          </>
        ) : (
          <>
            Accelerate with <KeyBadge>W</KeyBadge> / <KeyBadge>↑</KeyBadge>,
            brake or reverse with <KeyBadge>S</KeyBadge> / <KeyBadge>↓</KeyBadge>,
            and steer with <KeyBadge>A / D</KeyBadge> or{' '}
            <KeyBadge>← / →</KeyBadge>.
          </>
        ),
        <>
          <strong style={{ color: '#FFFFFF' }}>Road vs. Sand:</strong> Staying on
          the dark tarmac unlocks your full top speed. Leaving the road cuts speed
          sharply in desert sand.
        </>,
        <>
          If you see <KeyBadge tone="warn">GET BACK ON TRACK!</KeyBadge> at the
          top-center, steer back onto the road immediately to recover full speed.
        </>,
      ],
    },
    {
      tag: 'Cornering & Drift',
      title: 'Drift Corners to Charge Nitro',
      points: [
        isMob ? (
          <>
            While cornering above <strong style={{ color: '#FFFFFF' }}>72 km/h</strong>,
            hold the <KeyBadge>BRAKE / DRIFT</KeyBadge> pedal while steering (
            <KeyBadge>◀</KeyBadge> or <KeyBadge>▶</KeyBadge>) to kick into a
            power-slide!
          </>
        ) : (
          <>
            While cornering above <strong style={{ color: '#FFFFFF' }}>72 km/h</strong>,
            hold <KeyBadge>Space</KeyBadge> while steering (<KeyBadge>A / D</KeyBadge>{' '}
            or <KeyBadge>← / →</KeyBadge>) to initiate a power-slide!
          </>
        ),
        <>
          <strong style={{ color: '#FFFFFF' }}>Two Big Rewards:</strong> Drifting
          gives <strong style={{ color: '#FFFFFF' }}>40% sharper turn-in grip</strong>{' '}
          through tight hairpins and charges{' '}
          <KeyBadge tone="nitro">+18% Nitro / sec</KeyBadge>.
        </>,
        isMob ? (
          <>
            Pressing <KeyBadge>BRAKE</KeyBadge> while driving straight (or at low
            speed) brakes normally to a stop and reverses.
          </>
        ) : (
          <>
            Tip: Briefly lifting off throttle entering a bend also sharpens
            turn-in grip.
          </>
        ),
      ],
    },
    {
      tag: 'Nitro Boost Loop',
      title: 'Fill to 25% & Ignite Nitro Boost',
      points: [
        <>
          <strong style={{ color: '#FFFFFF' }}>Two Ways to Charge:</strong> Drift
          corners or drive through glowing blue{' '}
          <strong style={{ color: '#BAE6FD' }}>Nitro Canisters</strong> on the road (
          <KeyBadge tone="nitro">+28% Nitro</KeyBadge> each; canisters respawn
          every lap!).
        </>,
        <>
          <strong style={{ color: '#FFFFFF' }}>25% Minimum Threshold:</strong>{' '}
          Watch the vertical <strong style={{ color: THEME.amberSoft }}>25% tick mark</strong>{' '}
          on your Nitro bar—once at <strong>≥ 25%</strong>, Nitro turns bright cyan.
        </>,
        isMob ? (
          <>
            Hold the <KeyBadge tone="nitro">NITRO</KeyBadge> bar directly above
            your Gas &amp; Brake pedals to unleash twin jet thrusters!
          </>
        ) : (
          <>
            Hold <KeyBadge tone="nitro">Shift</KeyBadge> while moving to unleash
            twin jet thrusters! Release anytime to save remaining Nitro for the
            next straight.
          </>
        ),
      ],
    },
    {
      tag: 'HUD & Track Rules',
      title: 'Checkpoints, Minimap & Controls',
      points: [
        <>
          <strong style={{ color: '#FFFFFF' }}>Checkpoint Laps:</strong> Follow the
          circuit loop in order through all sector checkpoints back to the{' '}
          <strong style={{ color: '#FFFFFF' }}>Start/Finish Water Tower</strong>{' '}
          (reversing over the line will not count).
        </>,
        <>
          <strong style={{ color: '#FFFFFF' }}>Live 2D Minimap:</strong> Track
          upcoming hairpins and compare your{' '}
          <strong style={{ color: '#FB923C' }}>orange dot</strong> against ghosts or
          your <strong style={{ color: '#60A5FA' }}>blue 1v1 rival</strong>.
        </>,
        isMob ? (
          <>
            Tap <KeyBadge>❚❚</KeyBadge> (top-left) to Pause, or the{' '}
            <KeyBadge>Speaker</KeyBadge> button to Mute/Unmute engine audio. Hold{' '}
            <KeyBadge>GAS</KeyBadge> during <strong>3-2-1</strong> to launch on{' '}
            <strong>GO!</strong>
          </>
        ) : (
          <>
            Hold <KeyBadge>Q</KeyBadge> to <strong>Look Back</strong>, press{' '}
            <KeyBadge>M</KeyBadge> to Mute, <KeyBadge>Esc / P</KeyBadge> to
            Pause, or <KeyBadge>R</KeyBadge> to Quick-Restart in Solo mode.
          </>
        ),
      ],
    },
    {
      tag: 'Modes & Circuits',
      title: 'Ghosts, Time Trial & 1v1 Online',
      points: [
        <>
          <strong style={{ color: '#FFFFFF' }}>Race vs. Ghosts (Offline):</strong>{' '}
          Compete against <strong>Rustjaw</strong> and <strong>The Widow</strong>{' '}
          for <strong>1st / 3</strong> podium standings.
        </>,
        <>
          <strong style={{ color: '#FFFFFF' }}>Time Trial PB (Offline):</strong>{' '}
          Set records across all <strong>7 signature GP circuits</strong> (or any
          custom seed) and race your saved <strong>Personal Best Ghost</strong>.
        </>,
        <>
          <strong style={{ color: '#FFFFFF' }}>1v1 Online:</strong> Host a room,
          click <strong>Copy Invite Link</strong>, and send it to a friend to race
          live! <em>Note: Pausing in 1v1 does not freeze the live race.</em>
        </>,
      ],
    },
  ]
}

export default function Help() {
  const setShowHelp = useGameStore((s) => s.setShowHelp)
  const resetSettings = useGameStore((s) => s.resetSettings)
  const { isMobile, isPortrait } = useMobileUI()

  const [step, setStep] = useState(0)
  const [platformOverride, setPlatformOverride] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  const platform = platformOverride ?? (isMobile ? 'mobile' : 'pc')
  const slides = getSlides(platform)
  const totalSteps = slides.length
  const current = slides[step]
  const isLast = step === totalSteps - 1
  const compactLandscape = isMobile && !isPortrait

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'ArrowRight') {
        e.preventDefault()
        setStep((s) => Math.min(totalSteps - 1, s + 1))
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault()
        setStep((s) => Math.max(0, s - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [totalSteps])

  const handleClose = () => {
    setShowHelp(false)
  }

  const handleConfirmReset = () => {
    resetSettings()
    setConfirmReset(false)
    setResetDone(true)
  }

  return (
    <div
      style={{
        ...overlayBackdrop,
        padding: compactLandscape ? '10px 18px' : 20,
        zIndex: 30,
      }}
    >
      <div
        style={{
          ...cardStyle,
          maxWidth: compactLandscape
            ? 'min(94vw, 820px)'
            : 'min(92vw, 750px)',
          padding: compactLandscape ? '16px 20px' : '28px 32px',
        }}
      >
        {/* Header Row: Title + PC/Mobile Toggle + Skip Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: compactLandscape ? 12 : 18,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div
              style={{
                fontSize: compactLandscape ? 11.5 : 13,
                fontWeight: 900,
                letterSpacing: 1.8,
                color: THEME.rustBright,
                textTransform: 'uppercase',
              }}
            >
              Tutorial · Step {step + 1} of {totalSteps}
            </div>
            <h2
              style={{
                margin: '2px 0 0',
                fontSize: compactLandscape ? 21 : 28,
                fontWeight: 900,
                letterSpacing: 0.9,
              }}
            >
              HOW TO PLAY
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'flex',
                border: `1.5px solid ${THEME.borderStrong}`,
                borderRadius: 5,
                overflow: 'hidden',
                background: THEME.surfaceInset,
              }}
            >
              {[
                ['pc', 'PC'],
                ['mobile', 'Mobile'],
              ].map(([id, label], idx) => {
                const active = platform === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPlatformOverride(id)}
                    style={{
                      padding: compactLandscape ? '6px 13px' : '8px 16px',
                      border: 'none',
                      borderLeft:
                        idx > 0 ? `1.5px solid ${THEME.borderStrong}` : 'none',
                      background: active
                        ? `linear-gradient(135deg, ${THEME.rustBright} 0%, ${THEME.rustDeep} 100%)`
                        : 'transparent',
                      color: active ? '#FFFFFF' : THEME.textMuted,
                      fontSize: compactLandscape ? 12 : 13,
                      fontWeight: 800,
                      letterSpacing: 0.7,
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              className="wr-btn"
              onClick={handleClose}
              style={{
                ...secondaryBtn,
                padding: compactLandscape ? '6px 13px' : '8px 16px',
                fontSize: compactLandscape ? 12 : 13,
              }}
            >
              {isLast ? 'Close' : 'Skip ✕'}
            </button>
          </div>
        </div>

        {/* Slide Body */}
        <div
          style={{
            display: 'flex',
            flexDirection: compactLandscape ? 'row' : 'column',
            alignItems: compactLandscape ? 'stretch' : 'normal',
            gap: compactLandscape ? 16 : 16,
            marginBottom: compactLandscape ? 12 : 20,
          }}
        >
          <div
            style={{
              width: compactLandscape ? 270 : '100%',
              height: compactLandscape ? 'auto' : isPortrait ? 150 : 186,
              minHeight: compactLandscape ? 158 : undefined,
              flexShrink: 0,
              borderRadius: 6,
              border: `1.5px solid ${THEME.borderStrong}`,
              overflow: 'hidden',
              background: THEME.surfaceInset,
            }}
          >
            <SlideGraphic step={step} />
          </div>

          <div
            style={{
              flex: 1,
              padding: compactLandscape ? '12px 15px' : '18px 22px',
              borderRadius: 6,
              background: THEME.surfaceInset,
              border: `1.5px solid ${THEME.border}`,
            }}
          >
            <div
              style={{
                display: 'inline-block',
                padding: '3px 9px',
                borderRadius: 4,
                background: 'rgba(234, 88, 12, 0.22)',
                border: '1px solid rgba(234, 88, 12, 0.5)',
                color: THEME.amberSoft,
                fontSize: compactLandscape ? 10.5 : 11.5,
                fontWeight: 900,
                letterSpacing: 1.1,
                textTransform: 'uppercase',
                marginBottom: 8,
              }}
            >
              {current.tag}
            </div>
            <h3
              style={{
                margin: '0 0 10px',
                fontSize: compactLandscape ? 17 : 21,
                fontWeight: 900,
                color: '#FFFFFF',
              }}
            >
              {current.title}
            </h3>
            <ul
              style={{
                margin: 0,
                paddingLeft: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: compactLandscape ? 7 : 10,
                fontSize: compactLandscape ? 13.5 : 15.2,
                lineHeight: 1.52,
                color: THEME.text,
              }}
            >
              {current.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Step Dots + Back / Next */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <button
            type="button"
            className="wr-btn"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            style={{
              ...whiteBtn,
              width: 'auto',
              padding: compactLandscape ? '9px 18px' : '12px 22px',
              fontSize: compactLandscape ? 13.5 : 14.5,
              opacity: step === 0 ? 0.4 : 1,
              cursor: step === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ← Back
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {slides.map((s, idx) => {
              const active = idx === step
              return (
                <button
                  key={s.tag}
                  type="button"
                  aria-label={`Go to tutorial step ${idx + 1}: ${s.tag}`}
                  onClick={() => setStep(idx)}
                  style={{
                    width: active ? 30 : 12,
                    height: 12,
                    padding: 0,
                    borderRadius: 999,
                    border: `1.5px solid ${active ? THEME.rustBright : THEME.borderStrong}`,
                    background: active ? THEME.rustBright : THEME.surfaceElevated,
                    cursor: 'pointer',
                    transition: 'width 140ms ease, background-color 140ms ease',
                  }}
                />
              )
            })}
          </div>

          {isLast ? (
            <button
              type="button"
              className="wr-btn"
              onClick={handleClose}
              style={{
                ...primaryBtn,
                width: 'auto',
                padding: compactLandscape ? '9px 22px' : '12px 26px',
                fontSize: compactLandscape ? 13.5 : 14.5,
              }}
            >
              Got It!
            </button>
          ) : (
            <button
              type="button"
              className="wr-btn"
              onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
              style={{
                ...primaryBtn,
                width: 'auto',
                padding: compactLandscape ? '9px 22px' : '12px 26px',
                fontSize: compactLandscape ? 13.5 : 14.5,
              }}
            >
              Next →
            </button>
          )}
        </div>

        {/* Reset Settings & Saved Best Times */}
        <div
          style={{
            marginTop: compactLandscape ? 10 : 16,
            paddingTop: compactLandscape ? 9 : 13,
            borderTop: `1px dashed ${THEME.border}`,
          }}
        >
          {resetDone ? (
            <div
              style={{
                padding: '9px 12px',
                borderRadius: 5,
                background: 'rgba(34, 197, 94, 0.16)',
                border: `1.5px solid ${THEME.success}`,
                color: '#86EFAC',
                fontSize: 13,
                fontWeight: 700,
                textAlign: 'center',
              }}
            >
              Settings, driver name, and saved personal bests have been reset.
            </div>
          ) : !confirmReset ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '3px 10px',
                  color: THEME.textMuted,
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                Reset Settings &amp; Saved Best Times
              </button>
            </div>
          ) : (
            <div
              style={{
                padding: '11px 14px',
                borderRadius: 5,
                background: 'rgba(220, 38, 38, 0.15)',
                border: `1.5px solid ${THEME.danger}`,
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: THEME.dangerSoft,
                  marginBottom: 9,
                }}
              >
                Clear saved name, audio preference, and personal bests?
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => setConfirmReset(false)}
                  style={{ ...secondaryBtn, flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={handleConfirmReset}
                  style={{ ...dangerBtn, flex: 1 }}
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
