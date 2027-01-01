import { useMemo, useState } from 'react'
import { sound } from '../audio/sound'
import { useMobileUI } from '../game/touchInput'
import { TRACK_CATALOG, generateTrack } from '../game/trackMath'
import { getBestKey, useGameStore } from '../state/store'
import HubShell from './HubShell'
import {
  THEME,
  dangerBtn,
  inputStyle,
  labelStyle,
  primaryBtn,
  secondaryBtn,
  segmentedWrap,
  whiteBtn,
} from './styles'

function TrackPreviewSvg({ seed, laps, strokeColor = '#EA580C', size = 140 }) {
  const shape = useMemo(() => {
    const track = generateTrack(seed, laps)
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
    const pad = 16
    const inner = size - pad * 2
    const spanX = Math.max(1, maxX - minX)
    const spanZ = Math.max(1, maxZ - minZ)
    const scale = inner / Math.max(spanX, spanZ)
    const ox = pad + (inner - spanX * scale) * 0.5
    const oy = pad + (inner - spanZ * scale) * 0.5
    const project = (x, z) => ({
      sx: ox + (x - minX) * scale,
      sy: oy + (z - minZ) * scale,
    })

    const pts = track.points
      .map((p) => {
        const { sx, sy } = project(p.x, p.z)
        return `${sx.toFixed(1)},${sy.toFixed(1)}`
      })
      .join(' ')

    const st = track.start
    const sA = project(st.x - st.nx * 14, st.z - st.nz * 14)
    const sB = project(st.x + st.nx * 14, st.z + st.nz * 14)
    return { pts, sA, sB }
  }, [laps, seed, size])

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      height="100%"
      style={{ display: 'block', pointerEvents: 'none' }}
    >
      <polygon
        points={shape.pts}
        fill="none"
        stroke="rgba(0, 0, 0, 0.58)"
        strokeWidth="9.5"
        strokeLinejoin="round"
      />
      <polygon
        points={shape.pts}
        fill="none"
        stroke={strokeColor}
        strokeWidth="4.6"
        strokeLinejoin="round"
      />
      <line
        x1={shape.sA.sx}
        y1={shape.sA.sy}
        x2={shape.sB.sx}
        y2={shape.sB.sy}
        stroke="#FDE68A"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function BentoBanner({
  icon,
  title,
  subtitle,
  accent = THEME.rustBright,
  compact = false,
}) {
  return (
    <div
      style={{
        position: 'relative',
        zIndex: 2,
        marginTop: 'auto',
        padding: compact ? '11px 14px' : '16px 20px',
        background:
          'linear-gradient(90deg, rgba(16, 13, 11, 0.96) 0%, rgba(28, 22, 18, 0.88) 100%)',
        borderTop: `2.5px solid ${accent}`,
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 10 : 14,
      }}
    >
      <div
        style={{
          width: compact ? 32 : 40,
          height: compact ? 32 : 40,
          borderRadius: '50%',
          border: `1.5px solid ${accent}`,
          background: 'rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: accent,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: compact
              ? 'clamp(14px, 2.2vw, 17px)'
              : 'clamp(16px, 1.5vw, 22px)',
            fontWeight: 900,
            letterSpacing: 1.2,
            color: '#FFFFFF',
            textTransform: 'uppercase',
            lineHeight: 1.15,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: compact ? 11.5 : 13.5,
              fontWeight: 600,
              color: THEME.textMuted,
              marginTop: 3,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  )
}

function HomeBentoGrid({
  seed,
  laps,
  bestForSeed,
  serverStatus,
  compactLandscape,
  isPortrait,
  onPickGhosts,
  onPickTimeTrial,
  onPickMultiplayer,
  onPickTutorial,
}) {
  const cardBase = {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    borderRadius: 8,
    overflow: 'hidden',
    padding: 0,
    border: `1.5px solid ${THEME.borderStrong}`,
    background: THEME.surface,
    color: THEME.text,
    textAlign: 'left',
    cursor: 'pointer',
    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.56)',
  }

  const badgeFontSize = compactLandscape ? 10.5 : 12
  const badgePadding = compactLandscape ? '4px 9px' : '5px 12px'

  return (
    <div
      style={{
        width: '100%',
        height: isPortrait
          ? 'auto'
          : compactLandscape
            ? 'clamp(230px, calc(100dvh - 108px), 340px)'
            : 'clamp(430px, 67vh, 650px)',
        display: 'grid',
        gridTemplateColumns: isPortrait ? '1fr 1fr' : '1.14fr 1fr 1fr',
        gridTemplateRows: isPortrait ? '185px 165px 155px' : '1.08fr 0.92fr',
        gap: compactLandscape ? 12 : 18,
      }}
    >
      {/* 1. Tall Left Hero Card: Race vs. Ghosts */}
      <button
        type="button"
        className="wr-bento"
        onClick={onPickGhosts}
        style={{
          ...cardBase,
          gridColumn: isPortrait ? '1 / span 2' : '1 / 2',
          gridRow: isPortrait ? '1 / 2' : '1 / span 2',
          border: `2px solid ${THEME.rustBright}`,
          background:
            'linear-gradient(165deg, #3B1B10 0%, #221612 52%, #14110F 100%)',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 320 400"
          preserveAspectRatio="xMidYMid slice"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <defs>
            <linearGradient id="wr-hero-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C2D12" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#431407" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#120F0D" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill="url(#wr-hero-sky)" />
          <circle cx="215" cy="112" r="46" fill="#F59E0B" opacity="0.26" />
          <circle cx="215" cy="112" r="30" fill="#FDE68A" opacity="0.34" />
          <polygon
            points="0,205 52,165 112,165 148,205 205,152 268,152 320,198 320,400 0,400"
            fill="#271812"
          />
          <polygon
            points="142,198 188,198 308,400 12,400"
            fill="#2D2824"
          />
          <line
            x1="165"
            y1="202"
            x2="155"
            y2="370"
            stroke="#D4A86A"
            strokeWidth="4"
            strokeDasharray="16 14"
            opacity="0.7"
          />
          <g transform="translate(205, 245) scale(0.8)" opacity="0.68">
            <rect x="-22" y="-12" width="44" height="22" rx="4" fill="#6366F1" />
            <rect x="-28" y="2" width="10" height="14" rx="2" fill="#18181B" />
            <rect x="18" y="2" width="10" height="14" rx="2" fill="#18181B" />
          </g>
          <g transform="translate(105, 265) scale(0.86)" opacity="0.7">
            <rect x="-22" y="-12" width="44" height="22" rx="4" fill="#D97706" />
            <rect x="-28" y="2" width="10" height="14" rx="2" fill="#18181B" />
            <rect x="18" y="2" width="10" height="14" rx="2" fill="#18181B" />
          </g>
          <g transform="translate(158, 300) scale(1.06)">
            <polygon points="-14,14 -8,36 -2,14" fill="#38BDF8" opacity="0.88" />
            <polygon points="2,14 8,36 14,14" fill="#38BDF8" opacity="0.88" />
            <rect x="-30" y="-14" width="60" height="26" rx="5" fill="#C2955D" stroke="#120F0D" strokeWidth="2.5" />
            <rect x="-38" y="0" width="11" height="18" rx="3" fill="#14110F" />
            <rect x="27" y="0" width="11" height="18" rx="3" fill="#14110F" />
          </g>
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: compactLandscape ? '11px 13px' : '15px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span
            style={{
              padding: badgePadding,
              borderRadius: 4,
              background: 'rgba(234, 88, 12, 0.92)',
              color: '#FFFFFF',
              fontSize: badgeFontSize,
              fontWeight: 900,
              letterSpacing: 1.1,
              textTransform: 'uppercase',
            }}
          >
            OFFLINE RIVALS
          </span>
          <span
            style={{
              padding: badgePadding,
              borderRadius: 4,
              background: 'rgba(18, 15, 13, 0.82)',
              border: `1px solid ${THEME.borderStrong}`,
              color: THEME.sand,
              fontSize: badgeFontSize,
              fontWeight: 800,
            }}
          >
            {seed} · {laps}L
          </span>
        </div>

        <BentoBanner
          compact={compactLandscape}
          accent={THEME.rustBright}
          title="Race vs. Ghosts"
          subtitle="Select Track · Battle Rustjaw & The Widow"
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h12v3a6 6 0 0 1-12 0V4Zm-3 1h3v2a3 3 0 0 1-3-2Zm18 0h-3v2a3 3 0 0 0 3-2ZM10 14h4v4h3v2H7v-2h3v-4Z" />
            </svg>
          }
        />
      </button>

      {/* 2. Wide Top Card: 1v1 Online Multiplayer */}
      <button
        type="button"
        className="wr-bento"
        onClick={onPickMultiplayer}
        style={{
          ...cardBase,
          gridColumn: isPortrait ? '1 / span 2' : '2 / span 2',
          gridRow: isPortrait ? '2 / 3' : '1 / 2',
          background:
            'linear-gradient(135deg, #172336 0%, #1D1A18 58%, #2B1A13 100%)',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 460 190"
          preserveAspectRatio="xMidYMid slice"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <line x1="25" y1="48" x2="195" y2="48" stroke="#38BDF8" strokeWidth="2.2" opacity="0.3" />
          <line x1="65" y1="78" x2="255" y2="78" stroke="#F59E0B" strokeWidth="2.2" opacity="0.26" />
          <line x1="40" y1="108" x2="205" y2="108" stroke="#38BDF8" strokeWidth="1.8" opacity="0.24" />
          <g transform="translate(382, 18) scale(1.08)" opacity="0.5">
            <rect x="0" y="34" width="4" height="58" fill="#D4A86A" />
            <rect x="24" y="34" width="4" height="58" fill="#D4A86A" />
            <rect x="-4" y="16" width="36" height="20" rx="3" fill="#6D5E52" />
            <rect x="-4" y="23" width="36" height="5" fill="#38BDF8" />
            <polygon points="14,4 -6,16 34,16" fill="#C84B20" />
          </g>
          <g transform="translate(215, 70) scale(1.1)">
            <rect x="-34" y="-12" width="58" height="22" rx="4" fill="#C2955D" opacity="0.9" />
            <polygon points="-54,-3 -34,-9 -34,3" fill="#38BDF8" opacity="0.78" />
          </g>
          <g transform="translate(282, 98) scale(1.1)">
            <rect x="-34" y="-12" width="58" height="22" rx="4" fill="#2563EB" opacity="0.94" />
            <polygon points="-54,-3 -34,-9 -34,3" fill="#38BDF8" opacity="0.88" />
          </g>
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: compactLandscape ? '11px 13px' : '15px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              padding: badgePadding,
              borderRadius: 4,
              background: 'rgba(18, 15, 13, 0.84)',
              border: `1px solid ${
                serverStatus === 'online'
                  ? 'rgba(34, 197, 94, 0.65)'
                  : THEME.borderStrong
              }`,
              color: serverStatus === 'online' ? '#86EFAC' : THEME.textMuted,
              fontSize: badgeFontSize,
              fontWeight: 800,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: 7.5,
                height: 7.5,
                borderRadius: '50%',
                background:
                  serverStatus === 'online'
                    ? '#22C55E'
                    : serverStatus === 'connecting'
                      ? '#F59E0B'
                      : '#94A3B8',
              }}
            />
            {serverStatus === 'online'
              ? 'LIVE SERVER READY'
              : serverStatus === 'connecting'
                ? 'CONNECTING...'
                : 'SERVER OFFLINE'}
          </span>
        </div>

        <BentoBanner
          compact={compactLandscape}
          accent={THEME.nitroBright}
          title="1v1 Online Multiplayer"
          subtitle="Create Room · Share ?room=CODE Invite Link"
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        />
      </button>

      {/* 3. Bottom-Left Card: Time Trial (Personal Best) */}
      <button
        type="button"
        className="wr-bento"
        onClick={onPickTimeTrial}
        style={{
          ...cardBase,
          gridColumn: isPortrait ? '1 / 2' : '2 / 3',
          gridRow: isPortrait ? '3 / 4' : '2 / 3',
          background:
            'linear-gradient(150deg, #13232E 0%, #191715 70%, #14110F 100%)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: compactLandscape ? 6 : 12,
            top: compactLandscape ? 2 : 8,
            width: compactLandscape ? 98 : 'clamp(120px, 11vw, 156px)',
            height: compactLandscape ? 98 : 'clamp(120px, 11vw, 156px)',
            opacity: 0.84,
            pointerEvents: 'none',
          }}
        >
          <TrackPreviewSvg
            seed={seed}
            laps={laps}
            strokeColor="#38BDF8"
            size={130}
          />
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: compactLandscape ? '11px 13px' : '15px 18px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: badgePadding,
              borderRadius: 4,
              background: 'rgba(14, 165, 233, 0.22)',
              border: '1px solid rgba(56, 189, 248, 0.55)',
              color: '#BAE6FD',
              fontSize: badgeFontSize,
              fontWeight: 800,
              letterSpacing: 0.8,
            }}
          >
            {bestForSeed !== undefined
              ? `PB: ${bestForSeed.toFixed(2)}s`
              : 'NO PB YET'}
          </span>
        </div>

        <BentoBanner
          compact={compactLandscape}
          accent="#38BDF8"
          title="Time Trial (PB)"
          subtitle={`Race Your PB Ghost · ${seed}`}
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 1.5" />
              <path d="M9 2h6" />
            </svg>
          }
        />
      </button>

      {/* 4. Bottom-Right Card: How to Play / Tutorial */}
      <button
        type="button"
        className="wr-bento"
        onClick={onPickTutorial}
        style={{
          ...cardBase,
          gridColumn: isPortrait ? '2 / 3' : '3 / 4',
          gridRow: isPortrait ? '3 / 4' : '2 / 3',
          background:
            'linear-gradient(150deg, #2A2018 0%, #1A1613 65%, #120F0D 100%)',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 220 150"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        >
          <path
            d="M 105 118 Q 128 32 215 28"
            fill="none"
            stroke="rgba(212, 168, 106, 0.24)"
            strokeWidth="24"
          />
          <path
            d="M 105 118 Q 128 32 215 28"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.8"
            strokeDasharray="7 6"
            opacity="0.75"
          />
          <polygon
            points="174,34 156,60 170,60 164,84 190,54 174,54"
            fill="#38BDF8"
            opacity="0.88"
          />
        </svg>

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: compactLandscape ? '11px 13px' : '15px 18px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: badgePadding,
              borderRadius: 4,
              background: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid rgba(245, 158, 11, 0.55)',
              color: '#FDE68A',
              fontSize: badgeFontSize,
              fontWeight: 800,
              letterSpacing: 0.8,
            }}
          >
            5-STEP GUIDE
          </span>
        </div>

        <BentoBanner
          compact={compactLandscape}
          accent={THEME.amber}
          title="Tutorial"
          subtitle="Controls, Drift & Nitro Loop"
          icon={
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          }
        />
      </button>
    </div>
  )
}

function SinglePlayerSetup({
  seed,
  laps,
  soloMode,
  playerName,
  bestForSeed,
  compactLandscape,
  isPortrait,
  setSeed,
  setLaps,
  setSoloMode,
  setMenuTab,
  startSoloRace,
}) {
  const [seedDraft, setSeedDraft] = useState(seed)

  const selectPreset = (presetId) => {
    setSeedDraft(presetId)
    setSeed(presetId)
  }

  const handleRandomSeed = () => {
    const next = `DUNE-${Math.floor(100 + Math.random() * 900)}`
    setSeedDraft(next)
    setSeed(next)
  }

  const handleSeedBlur = () => {
    const clean = seedDraft.trim() || 'WASTELAND-1'
    setSeedDraft(clean)
    setSeed(clean)
  }

  const handleStart = (e) => {
    e.preventDefault()
    const clean = seedDraft.trim() || 'WASTELAND-1'
    setSeedDraft(clean)
    setSeed(clean)
    sound.unlock()
    startSoloRace()
  }

  return (
    <form
      onSubmit={handleStart}
      style={{
        width: '100%',
        display: 'grid',
        gridTemplateColumns: isPortrait ? '1fr' : '1.1fr 1fr',
        gap: compactLandscape ? 16 : 26,
        background:
          'linear-gradient(165deg, rgba(28, 23, 20, 0.95) 0%, rgba(18, 15, 13, 0.97) 100%)',
        border: `1.5px solid ${THEME.borderStrong}`,
        borderTop: `3.5px solid ${THEME.rustBright}`,
        borderRadius: 8,
        padding: compactLandscape ? '15px 18px' : '28px 32px',
        boxShadow: '0 22px 52px rgba(0, 0, 0, 0.65)',
      }}
    >
      {/* Left Column: Circuit Presets, Custom Seed & Live Vector Map */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: compactLandscape ? 10 : 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: compactLandscape ? 11 : 12.5,
              fontWeight: 800,
              letterSpacing: 1.8,
              color: THEME.rustBright,
            }}
          >
            SINGLE PLAYER SETUP
          </div>
          <h2
            style={{
              margin: '3px 0 0',
              fontSize: compactLandscape ? 21 : 30,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            SELECT CIRCUIT
          </h2>
        </div>

        {/* Preset Circuit Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compactLandscape
              ? 'repeat(4, 1fr)'
              : 'repeat(auto-fill, minmax(145px, 1fr))',
            gap: compactLandscape ? 6 : 9,
          }}
        >
          {TRACK_CATALOG.map((p) => {
            const active = seed === p.id
            return (
              <button
                key={p.id}
                type="button"
                className="wr-btn"
                onClick={() => selectPreset(p.id)}
                style={{
                  padding: compactLandscape ? '7px 8px' : '10px 11px',
                  borderRadius: 5,
                  border: active
                    ? `2px solid ${THEME.rustBright}`
                    : `1.5px solid ${THEME.border}`,
                  background: active
                    ? 'rgba(234, 88, 12, 0.24)'
                    : THEME.surfaceInset,
                  color: active ? '#FFFFFF' : THEME.textMuted,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    fontSize: compactLandscape ? 10.5 : 12.5,
                    fontWeight: 900,
                    letterSpacing: 0.4,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {p.id}
                </div>
                {!compactLandscape && (
                  <div
                    style={{
                      fontSize: 10.5,
                      color: THEME.sand,
                      marginTop: 3,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {p.tag}
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Custom Seed Input + Random */}
        <div>
          <label htmlFor="sp-track-seed" style={labelStyle}>
            Custom Seed
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              id="sp-track-seed"
              name="trackSeed"
              type="text"
              maxLength={24}
              value={seedDraft}
              onChange={(e) => setSeedDraft(e.target.value)}
              onBlur={handleSeedBlur}
              className="wr-input"
              style={{
                ...inputStyle,
                flex: 1,
                padding: compactLandscape ? '9px 12px' : '12px 15px',
              }}
            />
            <button
              type="button"
              className="wr-btn"
              onClick={handleRandomSeed}
              style={{
                ...secondaryBtn,
                padding: compactLandscape ? '9px 14px' : '12px 18px',
              }}
            >
              Random
            </button>
          </div>
        </div>

        {/* Live Circuit Map & PB Telemetry Box */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: compactLandscape ? 12 : 18,
            padding: compactLandscape ? '9px 12px' : '14px 18px',
            borderRadius: 6,
            background: THEME.surfaceInset,
            border: `1.5px solid ${THEME.border}`,
          }}
        >
          <div
            style={{
              width: compactLandscape ? 76 : 122,
              height: compactLandscape ? 76 : 122,
              flexShrink: 0,
            }}
          >
            <TrackPreviewSvg
              seed={seed}
              laps={laps}
              strokeColor={soloMode === 'timetrial' ? '#38BDF8' : '#EA580C'}
              size={130}
            />
          </div>
          <div
            style={{
              fontSize: compactLandscape ? 13 : 15,
              lineHeight: 1.55,
            }}
          >
            <div
              style={{
                fontWeight: 900,
                color: THEME.text,
                fontSize: compactLandscape ? 15 : 18,
                marginBottom: 2,
              }}
            >
              {seed}
            </div>
            <div style={{ color: THEME.textMuted }}>
              Distance:{' '}
              <strong style={{ color: THEME.text }}>{laps * 1400} m</strong> (
              {laps} {laps === 1 ? 'Lap' : 'Laps'})
            </div>
            <div style={{ color: THEME.textMuted }}>
              Personal Best:{' '}
              <strong
                style={{
                  color:
                    bestForSeed !== undefined ? THEME.nitroBright : THEME.sand,
                }}
              >
                {bestForSeed !== undefined
                  ? `${bestForSeed.toFixed(2)} s`
                  : 'None yet'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Mode, Laps & Start Action */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: compactLandscape ? 10 : 18,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: compactLandscape ? 10 : 18,
          }}
        >
          {/* Solo Mode Selection */}
          <div>
            <div style={labelStyle}>Race Mode</div>
            <div style={segmentedWrap}>
              {[
                ['ghosts', 'Race vs. Ghosts'],
                ['timetrial', 'Time Trial (PB)'],
              ].map(([id, label], idx) => {
                const active = soloMode === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSoloMode(id)}
                    style={{
                      flex: 1,
                      padding: compactLandscape ? '10px 10px' : '14px 12px',
                      border: 'none',
                      borderLeft:
                        idx > 0 ? `1.5px solid ${THEME.borderStrong}` : 'none',
                      background: active
                        ? `linear-gradient(135deg, ${THEME.rustBright} 0%, ${THEME.rustDeep} 100%)`
                        : 'transparent',
                      color: active ? '#FFFFFF' : THEME.textMuted,
                      fontSize: compactLandscape ? 12.5 : 14,
                      fontWeight: 800,
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Lap Count */}
          <div>
            <div style={labelStyle}>Race Laps</div>
            <div style={segmentedWrap}>
              {[1, 2, 3, 5].map((count, idx) => {
                const active = laps === count
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setLaps(count)}
                    style={{
                      flex: 1,
                      padding: compactLandscape ? '9px 0' : '13px 0',
                      border: 'none',
                      borderLeft:
                        idx > 0 ? `1.5px solid ${THEME.borderStrong}` : 'none',
                      background: active ? THEME.surfaceElevated : 'transparent',
                      color: active ? THEME.amberSoft : THEME.textMuted,
                      fontSize: compactLandscape ? 12.5 : 14,
                      fontWeight: 900,
                      cursor: 'pointer',
                    }}
                  >
                    {count} {count === 1 ? 'LAP' : 'LAPS'}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Clean Driver Readout */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: compactLandscape ? '8px 12px' : '13px 16px',
              borderRadius: 5,
              background: 'rgba(255, 255, 255, 0.035)',
              border: `1.5px solid ${THEME.border}`,
              fontSize: compactLandscape ? 13 : 14.5,
            }}
          >
            <span style={{ color: THEME.textMuted }}>
              Driver:{' '}
              <strong style={{ color: THEME.text }}>{playerName}</strong>
            </span>
            <button
              type="button"
              onClick={() => setMenuTab('options')}
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                color: THEME.sand,
                fontSize: compactLandscape ? 12.5 : 14,
                fontWeight: 800,
                textDecoration: 'underline',
                cursor: 'pointer',
              }}
            >
              Change Name
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            type="submit"
            className="wr-btn"
            style={{
              ...primaryBtn,
              padding: compactLandscape ? '12px 18px' : '17px 24px',
              fontSize: compactLandscape ? 14 : 16,
            }}
          >
            {soloMode === 'ghosts' ? 'Start Race vs. Ghosts' : 'Start Time Trial'}
          </button>
          <button
            type="button"
            className="wr-btn"
            onClick={() => setMenuTab('home')}
            style={{
              ...whiteBtn,
              padding: compactLandscape ? '10px 16px' : '14px 20px',
            }}
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </form>
  )
}

function OptionsPanel({
  playerName,
  muted,
  bestTimes,
  compactLandscape,
  setPlayerName,
  toggleMute,
  resetSettings,
  setMenuTab,
}) {
  const [nameDraft, setNameDraft] = useState(playerName)
  const [nameError, setNameError] = useState('')
  const [nameSaved, setNameSaved] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetDone, setResetDone] = useState(false)

  const pbCount = Object.keys(bestTimes || {}).length

  const handleSaveName = (e) => {
    e.preventDefault()
    const clean = nameDraft.trim()
    if (!clean) {
      setNameError('Enter a driver name (1–16 characters).')
      setNameSaved(false)
      return
    }
    setNameError('')
    setPlayerName(clean)
    setNameSaved(true)
    window.setTimeout(() => setNameSaved(false), 2000)
  }

  const handleConfirmReset = () => {
    resetSettings()
    setNameDraft('Drifter')
    setConfirmReset(false)
    setResetDone(true)
  }

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 680,
        background:
          'linear-gradient(165deg, rgba(28, 23, 20, 0.95) 0%, rgba(18, 15, 13, 0.97) 100%)',
        border: `1.5px solid ${THEME.borderStrong}`,
        borderTop: `3.5px solid ${THEME.rustBright}`,
        borderRadius: 8,
        padding: compactLandscape ? '15px 18px' : '28px 32px',
        boxShadow: '0 22px 52px rgba(0, 0, 0, 0.65)',
      }}
    >
      <div style={{ marginBottom: compactLandscape ? 12 : 18 }}>
        <div
          style={{
            fontSize: compactLandscape ? 11 : 12.5,
            fontWeight: 800,
            letterSpacing: 1.8,
            color: THEME.rustBright,
          }}
        >
          DRIVER PROFILE &amp; SETTINGS
        </div>
        <h2
          style={{
            margin: '3px 0 0',
            fontSize: compactLandscape ? 21 : 30,
            fontWeight: 900,
          }}
        >
          OPTIONS
        </h2>
      </div>

      {/* Validated Driver Name */}
      <form
        onSubmit={handleSaveName}
        style={{ marginBottom: compactLandscape ? 12 : 18 }}
      >
        <label htmlFor="opt-driver-name" style={labelStyle}>
          Driver Callsign (1–16 Characters)
        </label>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            id="opt-driver-name"
            name="driverName"
            type="text"
            maxLength={16}
            value={nameDraft}
            onChange={(e) => {
              setNameDraft(e.target.value)
              if (nameError) setNameError('')
              if (nameSaved) setNameSaved(false)
            }}
            placeholder="e.g. Max"
            className="wr-input"
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            type="submit"
            className="wr-btn"
            style={{
              ...primaryBtn,
              width: 'auto',
              padding: '12px 22px',
            }}
          >
            {nameSaved ? 'Saved!' : 'Save'}
          </button>
        </div>
        {nameError && (
          <div
            style={{
              color: THEME.dangerSoft,
              fontSize: 13.5,
              fontWeight: 700,
              marginTop: 6,
            }}
          >
            {nameError}
          </div>
        )}
      </form>

      {/* Audio Toggle */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: compactLandscape ? '11px 14px' : '15px 18px',
          borderRadius: 6,
          background: THEME.surfaceInset,
          border: `1.5px solid ${THEME.border}`,
          marginBottom: compactLandscape ? 12 : 18,
        }}
      >
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: THEME.text }}>
            V8 Engine &amp; Race Audio
          </div>
          <div style={{ fontSize: 12.5, color: THEME.textMuted, marginTop: 2 }}>
            Press M anytime during a race to mute or unmute
          </div>
        </div>
        <button
          type="button"
          className="wr-btn"
          onClick={() => {
            sound.unlock()
            toggleMute()
          }}
          style={{
            ...secondaryBtn,
            borderColor: muted ? THEME.danger : THEME.nitroBright,
            color: muted ? THEME.dangerSoft : '#BAE6FD',
          }}
        >
          {muted ? 'Muted' : 'Sound On'}
        </button>
      </div>

      {/* Reset Settings & Saved Best Times */}
      <div style={{ marginBottom: compactLandscape ? 12 : 18 }}>
        {resetDone ? (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 5,
              background: 'rgba(34, 197, 94, 0.14)',
              border: `1.5px solid ${THEME.success}`,
              color: '#86EFAC',
              fontSize: 13.5,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            Profile, preferences, and saved personal bests have been reset.
          </div>
        ) : !confirmReset ? (
          <button
            type="button"
            className="wr-btn"
            onClick={() => setConfirmReset(true)}
            style={{ ...secondaryBtn, width: '100%', padding: '12px 16px' }}
          >
            Reset Settings &amp; Saved Best Times ({pbCount}{' '}
            {pbCount === 1 ? 'Record' : 'Records'})
          </button>
        ) : (
          <div
            style={{
              padding: '13px 15px',
              borderRadius: 5,
              background: 'rgba(220, 38, 38, 0.14)',
              border: `1.5px solid ${THEME.danger}`,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 13.5,
                fontWeight: 700,
                color: THEME.dangerSoft,
                marginBottom: 10,
              }}
            >
              Clear driver name, audio preference, and all saved personal bests?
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

      <button
        type="button"
        className="wr-btn"
        onClick={() => setMenuTab('home')}
        style={whiteBtn}
      >
        ← Back to Home
      </button>
    </div>
  )
}

export default function Menu() {
  const menuTab = useGameStore((s) => s.menuTab)
  const seed = useGameStore((s) => s.seed)
  const laps = useGameStore((s) => s.laps)
  const soloMode = useGameStore((s) => s.soloMode)
  const playerName = useGameStore((s) => s.playerName)
  const muted = useGameStore((s) => s.muted)
  const bestTimes = useGameStore((s) => s.bestTimes)
  const serverStatus = useGameStore((s) => s.serverStatus)
  const setMenuTab = useGameStore((s) => s.setMenuTab)
  const setSeed = useGameStore((s) => s.setSeed)
  const setLaps = useGameStore((s) => s.setLaps)
  const setSoloMode = useGameStore((s) => s.setSoloMode)
  const setPlayerName = useGameStore((s) => s.setPlayerName)
  const startSoloRace = useGameStore((s) => s.startSoloRace)
  const openLobby = useGameStore((s) => s.openLobby)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const resetSettings = useGameStore((s) => s.resetSettings)
  const setShowHelp = useGameStore((s) => s.setShowHelp)

  const { isMobile, isPortrait } = useMobileUI()
  const compactLandscape = isMobile && !isPortrait

  const bestKey = getBestKey(seed, laps)
  const bestForSeed =
    bestTimes[bestKey] ?? (laps === 2 ? bestTimes[seed] : undefined)

  return (
    <HubShell activeTab={menuTab}>
      {menuTab === 'home' && (
        <HomeBentoGrid
          seed={seed}
          laps={laps}
          bestForSeed={bestForSeed}
          serverStatus={serverStatus}
          compactLandscape={compactLandscape}
          isPortrait={isPortrait}
          onPickGhosts={() => {
            sound.unlock()
            setSoloMode('ghosts')
            setMenuTab('singleplayer')
          }}
          onPickTimeTrial={() => {
            sound.unlock()
            setSoloMode('timetrial')
            setMenuTab('singleplayer')
          }}
          onPickMultiplayer={() => {
            sound.unlock()
            openLobby()
          }}
          onPickTutorial={() => {
            sound.unlock()
            setShowHelp(true)
          }}
        />
      )}

      {menuTab === 'singleplayer' && (
        <SinglePlayerSetup
          key={seed}
          seed={seed}
          laps={laps}
          soloMode={soloMode}
          playerName={playerName}
          bestForSeed={bestForSeed}
          compactLandscape={compactLandscape}
          isPortrait={isPortrait}
          setSeed={setSeed}
          setLaps={setLaps}
          setSoloMode={setSoloMode}
          setMenuTab={setMenuTab}
          startSoloRace={startSoloRace}
        />
      )}

      {menuTab === 'options' && (
        <OptionsPanel
          playerName={playerName}
          muted={muted}
          bestTimes={bestTimes}
          compactLandscape={compactLandscape}
          setPlayerName={setPlayerName}
          toggleMute={toggleMute}
          resetSettings={resetSettings}
          setMenuTab={setMenuTab}
        />
      )}
    </HubShell>
  )
}
