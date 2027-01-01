import { useEffect, useRef, useState } from 'react'
import { sound } from '../audio/sound'
import { resetTouchInput, touchInput, useMobileUI } from '../game/touchInput'
import { useGameStore } from '../state/store'

function TouchButton({
  action,
  ariaLabel,
  style,
  activeStyle,
  children,
}) {
  const activePointersRef = useRef(new Set())
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    const pointers = activePointersRef.current
    return () => {
      pointers.clear()
      touchInput[action] = false
    }
  }, [action])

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
    activePointersRef.current.add(e.pointerId)
    touchInput[action] = true
    setPressed(true)
  }

  const release = (e) => {
    e.preventDefault()
    activePointersRef.current.delete(e.pointerId)
    if (activePointersRef.current.size === 0) {
      touchInput[action] = false
      setPressed(false)
    }
  }

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 0,
        background: 'transparent',
        border: 'none',
        fontFamily: 'inherit',
        fontWeight: 900,
        letterSpacing: 0.8,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        cursor: 'pointer',
        transition:
          'transform 75ms ease, filter 90ms ease, box-shadow 90ms ease, border-color 90ms ease, background 90ms ease',
        ...style,
        ...(pressed ? activeStyle : null),
      }}
    >
      {typeof children === 'function' ? children(pressed) : children}
    </button>
  )
}

/**
 * Realistic top-hinged wide brushed-metal & rubber sports-car Brake/Drift pedal SVG.
 */
function BrakePedalSvg({ pressed }) {
  return (
    <svg
      viewBox="0 0 110 104"
      width="100%"
      height="100%"
      style={{
        display: 'block',
        overflow: 'visible',
        pointerEvents: 'none',
        filter: pressed
          ? 'drop-shadow(0 2px 10px rgba(239, 68, 68, 0.7))'
          : 'drop-shadow(0 7px 12px rgba(0, 0, 0, 0.52))',
      }}
    >
      <defs>
        <linearGradient id="wr-brake-metal" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor={pressed ? '#FCA5A5' : '#D6D3D1'} />
          <stop offset="45%" stopColor={pressed ? '#EF4444' : '#9CA3AF'} />
          <stop offset="100%" stopColor={pressed ? '#991B1B' : '#57534E'} />
        </linearGradient>
        <linearGradient id="wr-brake-bevel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5F5F4" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#1C1917" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Top hinged steel mounting arm */}
      <rect
        x="45"
        y="1"
        width="20"
        height="20"
        rx="4"
        fill="#272422"
        stroke="#0C0A09"
        strokeWidth="2"
      />
      <rect x="50" y="3" width="10" height="13" rx="2" fill="#44403C" />

      {/* Outer rubberized pedal housing */}
      <path
        d="M12 18 H98 A9 9 0 0 1 107 27 L101 86 A10 10 0 0 1 91 95 H19 A10 10 0 0 1 9 86 L3 27 A9 9 0 0 1 12 18 Z"
        fill="#1C1917"
        stroke={pressed ? '#F87171' : '#0C0A09'}
        strokeWidth="2.5"
      />

      {/* Brushed aluminum face plate */}
      <path
        d="M16 23 H94 A6 6 0 0 1 100 29 L95 82 A7 7 0 0 1 88 89 H22 A7 7 0 0 1 15 82 L10 29 A6 6 0 0 1 16 23 Z"
        fill="url(#wr-brake-metal)"
        stroke="url(#wr-brake-bevel)"
        strokeWidth="2"
      />

      {/* Drilled rubber anti-slip studs (3 columns x 2 rows) */}
      {[29, 55, 81].map((cx) =>
        [37, 53].map((cy) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="5.6" fill="#18181B" />
            <circle
              cx={cx}
              cy={cy - 0.6}
              r="4.2"
              fill="#27272A"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="0.9"
            />
          </g>
        )),
      )}

      {/* Recessed label plate */}
      <rect
        x="19"
        y="63"
        width="72"
        height="21"
        rx="4"
        fill="rgba(20, 17, 15, 0.86)"
        stroke="rgba(255, 255, 255, 0.24)"
        strokeWidth="1"
      />
      <text
        x="55"
        y="74.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="900"
        letterSpacing="1.2"
      >
        BRAKE
      </text>
      <text
        x="55"
        y="81.8"
        textAnchor="middle"
        fill="#FDE68A"
        fontSize="7.2"
        fontWeight="800"
        letterSpacing="1.1"
      >
        DRIFT
      </text>
    </svg>
  )
}

/**
 * Realistic floor-hinged tall brushed-aluminum sports-car Accelerator (Gas) pedal SVG
 * with two vertical columns of drilled rubber grip studs (inspired by the reference image).
 */
function GasPedalSvg({ pressed }) {
  return (
    <svg
      viewBox="0 0 92 132"
      width="100%"
      height="100%"
      style={{
        display: 'block',
        overflow: 'visible',
        pointerEvents: 'none',
        filter: pressed
          ? 'drop-shadow(0 2px 12px rgba(249, 115, 22, 0.78))'
          : 'drop-shadow(0 8px 14px rgba(0, 0, 0, 0.55))',
      }}
    >
      <defs>
        <linearGradient id="wr-gas-metal" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={pressed ? '#FED7AA' : '#E7E5E4'} />
          <stop offset="48%" stopColor={pressed ? '#F97316' : '#A8A29E'} />
          <stop offset="100%" stopColor={pressed ? '#C2410C' : '#6B6661'} />
        </linearGradient>
        <linearGradient id="wr-gas-bevel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1C1917" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Floor hinge base mount */}
      <rect
        x="24"
        y="118"
        width="44"
        height="11"
        rx="3.5"
        fill="#1C1917"
        stroke="#0C0A09"
        strokeWidth="2"
      />

      {/* Outer rubberized sports-pedal backing */}
      <path
        d="M20 6 H72 A11 11 0 0 1 83 17 L79 113 A9 9 0 0 1 70 122 H22 A9 9 0 0 1 13 113 L9 17 A11 11 0 0 1 20 6 Z"
        fill="#1C1917"
        stroke={pressed ? '#FB923C' : '#0C0A09'}
        strokeWidth="2.5"
      />

      {/* Brushed aluminum metallic pedal face */}
      <path
        d="M23 11 H69 A7 7 0 0 1 76 18 L73 109 A6 6 0 0 1 67 115 H25 A6 6 0 0 1 19 109 L16 18 A7 7 0 0 1 23 11 Z"
        fill="url(#wr-gas-metal)"
        stroke="url(#wr-gas-bevel)"
        strokeWidth="2"
      />

      {/* Corner hex bolts */}
      {[
        [25, 18],
        [67, 18],
        [27, 108],
        [65, 108],
      ].map(([bx, by], i) => (
        <circle
          key={i}
          cx={bx}
          cy={by}
          r="2.1"
          fill="#44403C"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.7"
        />
      ))}

      {/* 2 vertical columns x 4 rows of black rubber grip studs */}
      {[34, 58].map((cx) =>
        [29, 45, 61, 77].map((cy) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="5.5" fill="#18181B" />
            <circle
              cx={cx}
              cy={cy - 0.6}
              r="4.1"
              fill="#27272A"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="0.9"
            />
          </g>
        )),
      )}

      {/* Recessed throttle badge */}
      <rect
        x="24"
        y="90"
        width="44"
        height="15"
        rx="3.5"
        fill={pressed ? 'rgba(154, 52, 18, 0.92)' : 'rgba(20, 17, 15, 0.84)'}
        stroke="rgba(255, 255, 255, 0.25)"
        strokeWidth="1"
      />
      <text
        x="46"
        y="101"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="10.5"
        fontWeight="900"
        letterSpacing="1.4"
      >
        GAS
      </text>
    </svg>
  )
}

/**
 * Ergonomic multi-touch mobile driving controls:
 * - Left side: Left & Right steering buttons together
 * - Bottom-right: Realistic brushed-metal Brake & Gas racing pedals side by side
 * - Above Gas & Brake: Full-width Nitro boost button with integrated charge gauge
 */
export default function TouchControls({ nitroBarEl, nitroLabelEl }) {
  const gameState = useGameStore((s) => s.gameState)
  const { isPortrait } = useMobileUI()
  const visible = gameState === 'countdown' || gameState === 'playing'

  useEffect(() => {
    if (!visible) {
      resetTouchInput()
    }
    return () => resetTouchInput()
  }, [visible])

  if (!visible) return null

  // Ergonomic thumb-zone insets: pulled inward from bezels/curved corners and higher in portrait
  const edgeOffsetLeft = isPortrait
    ? 'max(calc(env(safe-area-inset-left, 0px) + 14px), clamp(16px, 4.5vw, 30px))'
    : 'max(calc(env(safe-area-inset-left, 0px) + 20px), clamp(26px, 5.4vw, 68px))'
  const edgeOffsetRight = isPortrait
    ? 'max(calc(env(safe-area-inset-right, 0px) + 14px), clamp(16px, 4.5vw, 30px))'
    : 'max(calc(env(safe-area-inset-right, 0px) + 20px), clamp(26px, 5.4vw, 68px))'
  const edgeOffsetBottom = isPortrait
    ? 'max(calc(env(safe-area-inset-bottom, 0px) + 28px), clamp(38px, 8.2vh, 76px))'
    : 'max(calc(env(safe-area-inset-bottom, 0px) + 18px), clamp(24px, 7.2vh, 48px))'

  const steerBtnBase = {
    width: isPortrait
      ? 'clamp(58px, 16.5vw, 78px)'
      : 'clamp(66px, 11.6vw, 102px)',
    height: isPortrait
      ? 'clamp(58px, 16.5vw, 78px)'
      : 'clamp(64px, 19.5vh, 92px)',
    borderRadius: 15,
    background: 'rgba(26, 23, 21, 0.7)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    border: '2px solid rgba(239, 232, 216, 0.72)',
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.38)',
    color: '#F5EFE6',
  }

  const steerBtnActive = {
    background: 'rgba(239, 232, 216, 0.3)',
    borderColor: '#38BDF8',
    boxShadow: '0 2px 14px rgba(56, 189, 248, 0.48)',
    color: '#FFFFFF',
    transform: 'scale(0.94)',
  }

  return (
    <>
      {/* Left Side: Left & Right Steering Controls Together in Ergonomic Thumb Zone */}
      <div
        style={{
          position: 'absolute',
          bottom: edgeOffsetBottom,
          left: edgeOffsetLeft,
          display: 'flex',
          alignItems: 'center',
          gap: isPortrait
            ? 'clamp(8px, 2.4vw, 14px)'
            : 'clamp(10px, 1.8vw, 18px)',
          padding: '7px',
          borderRadius: 20,
          background: 'rgba(20, 17, 15, 0.3)',
          border: '1px solid rgba(239, 232, 216, 0.2)',
          zIndex: 16,
          touchAction: 'none',
        }}
      >
        <TouchButton
          action="left"
          ariaLabel="Steer Left"
          style={steerBtnBase}
          activeStyle={steerBtnActive}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </TouchButton>

        <TouchButton
          action="right"
          ariaLabel="Steer Right"
          style={steerBtnBase}
          activeStyle={steerBtnActive}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </TouchButton>
      </div>

      {/* Bottom-Right: Nitro Directly Above Side-by-Side Brake & Gas Racing Pedals */}
      <div
        style={{
          position: 'absolute',
          bottom: edgeOffsetBottom,
          right: edgeOffsetRight,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: isPortrait
            ? 'clamp(10px, 2.2vh, 14px)'
            : 'clamp(10px, 2.6vh, 15px)',
          zIndex: 16,
          touchAction: 'none',
        }}
      >
        {/* Nitro Button (Directly Above Gas & Brake Pedals) */}
        <TouchButton
          action="boost"
          ariaLabel="Activate Nitro"
          style={{
            position: 'relative',
            width: '100%',
            height: isPortrait
              ? 'clamp(44px, 11.5vw, 52px)'
              : 'clamp(44px, 12.2vh, 54px)',
            borderRadius: 999,
            overflow: 'hidden',
            background: 'rgba(15, 23, 42, 0.84)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            border: '2px solid rgba(56, 189, 248, 0.88)',
            boxShadow: '0 6px 16px rgba(0, 0, 0, 0.44)',
            color: '#F8FAFC',
          }}
          activeStyle={{
            borderColor: '#E0F2FE',
            boxShadow: '0 0 20px rgba(56, 189, 248, 0.8)',
            transform: 'scale(0.95)',
          }}
        >
          {/* Live Nitro Fill Bar */}
          <div
            ref={nitroBarEl}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '0%',
              background: 'rgba(148, 163, 184, 0.42)',
              transition: 'background 120ms linear',
              pointerEvents: 'none',
            }}
          />
          {/* 25% Activation Threshold Tick */}
          <div
            style={{
              position: 'absolute',
              left: '25%',
              top: 0,
              bottom: 0,
              width: 2,
              background: 'rgba(255, 255, 255, 0.5)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'relative',
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '0 12px',
              pointerEvents: 'none',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="#38BDF8"
              stroke="#E0F2FE"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span
              ref={nitroLabelEl}
              data-mobile="true"
              style={{
                fontSize: 'clamp(11px, 2.8vmin, 13.5px)',
                fontWeight: 900,
                letterSpacing: 0.9,
                color: 'rgba(241, 245, 249, 0.92)',
                textShadow: '0 1px 4px rgba(0, 0, 0, 0.8)',
                whiteSpace: 'nowrap',
              }}
            >
              NITRO · 0%
            </span>
          </div>
        </TouchButton>

        {/* Realistic Sports-Car Brake & Gas Pedals Side by Side */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            gap: isPortrait
              ? 'clamp(10px, 3vw, 16px)'
              : 'clamp(12px, 2.2vw, 20px)',
            padding: '2px 4px 0',
          }}
        >
          {/* Wide Top-Hinged Brake / Drift Pedal */}
          <TouchButton
            action="backward"
            ariaLabel="Brake, Drift, and Reverse"
            style={{
              width: isPortrait
                ? 'clamp(66px, 18.5vw, 86px)'
                : 'clamp(74px, 12.2vw, 106px)',
              height: isPortrait
                ? 'clamp(64px, 18vw, 84px)'
                : 'clamp(70px, 20vh, 98px)',
              transformOrigin: '50% 12%',
            }}
            activeStyle={{
              transform: 'perspective(260px) rotateX(-16deg) scale(0.95) translateY(3px)',
            }}
          >
            {(pressed) => <BrakePedalSvg pressed={pressed} />}
          </TouchButton>

          {/* Tall Floor-Hinged Brushed-Metal Gas Pedal */}
          <TouchButton
            action="forward"
            ariaLabel="Gas Accelerate"
            style={{
              width: isPortrait
                ? 'clamp(58px, 15.8vw, 76px)'
                : 'clamp(64px, 10.6vw, 92px)',
              height: isPortrait
                ? 'clamp(86px, 24vw, 112px)'
                : 'clamp(92px, 26.5vh, 128px)',
              transformOrigin: '50% 96%',
            }}
            activeStyle={{
              transform: 'perspective(260px) rotateX(17deg) scale(0.96) translateY(2px)',
            }}
          >
            {(pressed) => <GasPedalSvg pressed={pressed} />}
          </TouchButton>
        </div>
      </div>
    </>
  )
}
