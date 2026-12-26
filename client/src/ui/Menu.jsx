import { useState } from 'react'
import { getBestKey, useGameStore } from '../state/store'
import { sound } from '../audio/sound'
import {
  COLORS,
  cardStyle,
  inputStyle,
  labelStyle,
  overlayBackdrop,
  primaryBtn,
  secondaryBtn,
  segmentedWrap,
  whiteBtn,
} from './styles'

const menuItemStyle = {
  width: '100%',
  padding: '15px 12px',
  background: 'transparent',
  border: 'none',
  color: COLORS.paper,
  fontSize: 22,
  fontWeight: 800,
  letterSpacing: 3,
  textTransform: 'uppercase',
  cursor: 'pointer',
  textShadow: '0 2px 12px rgba(26, 23, 21, 0.7)',
  transition: 'transform 120ms ease, color 120ms ease',
}

const dividerStyle = {
  width: '100%',
  height: 2,
  background: COLORS.rust,
  opacity: 0.9,
}

export default function Menu() {
  const seed = useGameStore((s) => s.seed)
  const laps = useGameStore((s) => s.laps)
  const soloMode = useGameStore((s) => s.soloMode)
  const playerName = useGameStore((s) => s.playerName)
  const muted = useGameStore((s) => s.muted)
  const bestTimes = useGameStore((s) => s.bestTimes)
  const serverStatus = useGameStore((s) => s.serverStatus)
  const setSeed = useGameStore((s) => s.setSeed)
  const setLaps = useGameStore((s) => s.setLaps)
  const setSoloMode = useGameStore((s) => s.setSoloMode)
  const setPlayerName = useGameStore((s) => s.setPlayerName)
  const startSoloRace = useGameStore((s) => s.startSoloRace)
  const openLobby = useGameStore((s) => s.openLobby)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const setShowHelp = useGameStore((s) => s.setShowHelp)

  // Progressive disclosure: clean minimal title screen -> focused race setup
  const [view, setView] = useState('title') // 'title' | 'setup'
  const [hovered, setHovered] = useState('')
  const [nameDraft, setNameDraft] = useState(playerName)
  const [seedDraft, setSeedDraft] = useState(seed)
  const [nameError, setNameError] = useState('')

  const bestKey = getBestKey(seed, laps)
  const bestForSeed =
    bestTimes[bestKey] ?? (laps === 2 ? bestTimes[seed] : undefined)

  const handleStart = (e) => {
    e.preventDefault()
    const cleanName = nameDraft.trim()
    if (!cleanName) {
      setNameError('Enter a driver name (1–16 characters).')
      return
    }
    setNameError('')
    setPlayerName(cleanName)
    setSeed(seedDraft)
    sound.unlock()
    startSoloRace()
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

  // Minimal cinematic landing title screen
  if (view === 'title') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background:
            'radial-gradient(circle at center, rgba(26, 23, 21, 0.25) 0%, rgba(26, 23, 21, 0.62) 100%)',
          padding: 24,
          zIndex: 20,
        }}
      >
        {/* Minimalist Title Header */}
        <div style={{ textAlign: 'center', marginBottom: 42 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 4,
              color: COLORS.sand,
              textTransform: 'uppercase',
              marginBottom: 8,
              textShadow: '0 2px 8px rgba(0,0,0,0.6)',
            }}
          >
            Desert Circuit
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(34px, 6vw, 56px)',
              fontWeight: 900,
              letterSpacing: 4,
              color: COLORS.paper,
              textShadow: `3px 3px 0 ${COLORS.ink}, 0 8px 28px rgba(0,0,0,0.5)`,
              lineHeight: 1.05,
            }}
          >
            WASTELAND RACER
          </h1>
        </div>

        {/* Clean Vertical Menu Stack with Rust Dividers */}
        <nav
          aria-label="Main Menu"
          style={{
            width: '100%',
            maxWidth: 290,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={dividerStyle} />

          <button
            type="button"
            onClick={() => {
              sound.unlock()
              setView('setup')
            }}
            onMouseEnter={() => setHovered('play')}
            onMouseLeave={() => setHovered('')}
            style={{
              ...menuItemStyle,
              color: hovered === 'play' ? COLORS.nitroBright : COLORS.paper,
              transform: hovered === 'play' ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            Play
          </button>

          <div style={dividerStyle} />

          <button
            type="button"
            disabled={serverStatus !== 'online'}
            onClick={() => {
              sound.unlock()
              openLobby()
            }}
            onMouseEnter={() => setHovered('1v1')}
            onMouseLeave={() => setHovered('')}
            title={
              serverStatus === 'online'
                ? 'Race a friend online'
                : 'Server offline — use Play for offline modes'
            }
            style={{
              ...menuItemStyle,
              opacity: serverStatus === 'online' ? 1 : 0.45,
              cursor: serverStatus === 'online' ? 'pointer' : 'not-allowed',
              color:
                hovered === '1v1' && serverStatus === 'online'
                  ? COLORS.nitroBright
                  : COLORS.paper,
              transform:
                hovered === '1v1' && serverStatus === 'online'
                  ? 'scale(1.05)'
                  : 'scale(1)',
            }}
          >
            1v1 Online
          </button>

          <div style={dividerStyle} />

          <button
            type="button"
            onClick={() => setShowHelp(true)}
            onMouseEnter={() => setHovered('options')}
            onMouseLeave={() => setHovered('')}
            style={{
              ...menuItemStyle,
              color: hovered === 'options' ? COLORS.nitroBright : COLORS.paper,
              transform: hovered === 'options' ? 'scale(1.05)' : 'scale(1)',
            }}
          >
            Options
          </button>

          <div style={dividerStyle} />
        </nav>

        {/* Unobtrusive Corner Audio & Server Status */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px',
            borderRadius: 3,
            background: COLORS.paperSoft,
            border: `2px solid ${COLORS.ink}`,
            boxShadow: `2px 2px 0 ${COLORS.ink}`,
            fontSize: 12,
            fontWeight: 700,
            color: COLORS.ink,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              border: `1.5px solid ${COLORS.ink}`,
              background:
                serverStatus === 'online'
                  ? '#22C55E'
                  : serverStatus === 'connecting'
                    ? '#F59E0B'
                    : '#94A3B8',
            }}
          />
          <span>
            {serverStatus === 'online'
              ? 'Server: Online'
              : serverStatus === 'connecting'
                ? 'Server: Connecting...'
                : 'Server: Offline (Solo Ready)'}
          </span>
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
            position: 'absolute',
            bottom: 20,
            right: 22,
            background: COLORS.paperSoft,
          }}
        >
          Audio: {muted ? 'Muted' : 'On'}
        </button>
      </div>
    )
  }

  // Focused Race Setup Panel (opened after clicking "Play")
  return (
    <div style={overlayBackdrop}>
      <form onSubmit={handleStart} style={cardStyle}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 2.2,
              color: COLORS.inkMuted,
              textTransform: 'uppercase',
            }}
          >
            Solo Race Setup
          </div>
          <h2
            style={{
              margin: '4px 0 4px',
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            SELECT TRACK
          </h2>
        </div>

        {/* Driver Name */}
        <div style={{ marginBottom: 13 }}>
          <label htmlFor="driver-name" style={labelStyle}>
            Driver Name
          </label>
          <input
            id="driver-name"
            name="driverName"
            type="text"
            maxLength={16}
            value={nameDraft}
            onChange={(e) => {
              setNameDraft(e.target.value)
              if (nameError) setNameError('')
            }}
            placeholder="e.g. Max"
            className="wr-input"
            style={inputStyle}
          />
          {nameError && (
            <div
              style={{
                color: COLORS.danger,
                fontSize: 12,
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              {nameError}
            </div>
          )}
        </div>

        {/* Track Seed & Presets */}
        <div style={{ marginBottom: 13 }}>
          <label htmlFor="menu-track-seed" style={labelStyle}>
            Track Circuit
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              id="menu-track-seed"
              name="trackSeed"
              type="text"
              maxLength={24}
              value={seedDraft}
              onChange={(e) => setSeedDraft(e.target.value)}
              onBlur={handleSeedBlur}
              className="wr-input"
              style={{ ...inputStyle, flex: 1, fontWeight: 700 }}
            />
            <button
              type="button"
              onClick={handleRandomSeed}
              className="wr-btn"
              style={{ ...secondaryBtn, whiteSpace: 'nowrap' }}
            >
              Random
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, marginTop: 7, flexWrap: 'wrap' }}>
            {['WASTELAND-1', 'REDLINE-GP', 'SWITCHBACK'].map((preset) => {
              const active = seed === preset
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setSeedDraft(preset)
                    setSeed(preset)
                  }}
                  style={{
                    padding: '4px 9px',
                    borderRadius: 2,
                    border: `1.5px solid ${COLORS.ink}`,
                    background: active ? COLORS.ink : COLORS.paper,
                    color: active ? COLORS.paper : COLORS.ink,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 0.6,
                    cursor: 'pointer',
                  }}
                >
                  {preset}
                </button>
              )
            })}
          </div>

          <div style={{ fontSize: 12, color: COLORS.inkMuted, marginTop: 6 }}>
            {bestForSeed !== undefined ? (
              <>
                Personal Best on <strong>{seed}</strong> ({laps}L):{' '}
                <strong style={{ color: COLORS.ink }}>
                  {bestForSeed.toFixed(2)} s
                </strong>
              </>
            ) : (
              <>Same seed always generates the exact same GP circuit.</>
            )}
          </div>
        </div>

        {/* Race Laps */}
        <div style={{ marginBottom: 13 }}>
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
                    padding: '7px 0',
                    border: 'none',
                    borderLeft: idx > 0 ? `2px solid ${COLORS.ink}` : 'none',
                    background: active ? COLORS.espresso : COLORS.paper,
                    color: active ? COLORS.paper : COLORS.ink,
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {count} {count === 1 ? 'LAP' : 'LAPS'}
                </button>
              )
            })}
          </div>
        </div>

        {/* Mode */}
        <div style={{ marginBottom: 16 }}>
          <div style={labelStyle}>Mode</div>
          <div style={segmentedWrap}>
            <button
              type="button"
              onClick={() => setSoloMode('ghosts')}
              style={{
                flex: 1,
                padding: '9px 10px',
                border: 'none',
                background:
                  soloMode === 'ghosts' ? COLORS.espresso : COLORS.paper,
                color: soloMode === 'ghosts' ? COLORS.paper : COLORS.ink,
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Race vs. Ghosts
            </button>
            <button
              type="button"
              onClick={() => setSoloMode('timetrial')}
              style={{
                flex: 1,
                padding: '9px 10px',
                border: 'none',
                borderLeft: `2px solid ${COLORS.ink}`,
                background:
                  soloMode === 'timetrial' ? COLORS.espresso : COLORS.paper,
                color: soloMode === 'timetrial' ? COLORS.paper : COLORS.ink,
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              Time Trial (PB)
            </button>
          </div>
        </div>

        <button type="submit" className="wr-btn" style={primaryBtn}>
          {soloMode === 'ghosts' ? 'Start Race vs. Ghosts' : 'Start Time Trial'}
        </button>

        <button
          type="button"
          className="wr-btn"
          onClick={() => setView('title')}
          style={{ ...whiteBtn, marginTop: 10 }}
        >
          Back
        </button>
      </form>
    </div>
  )
}
