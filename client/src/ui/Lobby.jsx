import { useState } from 'react'
import { sound } from '../audio/sound'
import { useMobileUI } from '../game/touchInput'
import { TRACK_CATALOG } from '../game/trackMath'
import {
  createRoom,
  joinRoom,
  leaveRoom,
  requestRaceStart,
  socket,
} from '../net/socket'
import { useGameStore } from '../state/store'
import HubShell from './HubShell'
import {
  THEME,
  inputStyle,
  labelStyle,
  primaryBtn,
  secondaryBtn,
  segmentedWrap,
  whiteBtn,
} from './styles'

export default function Lobby() {
  const playerName = useGameStore((s) => s.playerName)
  const seed = useGameStore((s) => s.seed)
  const laps = useGameStore((s) => s.laps)
  const serverStatus = useGameStore((s) => s.serverStatus)
  const inviteCode = useGameStore((s) => s.inviteCode)
  const roomCode = useGameStore((s) => s.roomCode)
  const isHost = useGameStore((s) => s.isHost)
  const mySocketId = useGameStore((s) => s.mySocketId)
  const roomPlayers = useGameStore((s) => s.roomPlayers)
  const roomError = useGameStore((s) => s.roomError)
  const opponentLeftNotice = useGameStore((s) => s.opponentLeftNotice)
  const setPlayerName = useGameStore((s) => s.setPlayerName)
  const setSeed = useGameStore((s) => s.setSeed)
  const setLaps = useGameStore((s) => s.setLaps)
  const applyRoomUpdate = useGameStore((s) => s.applyRoomUpdate)
  const setRoomError = useGameStore((s) => s.setRoomError)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  const { isMobile, isPortrait } = useMobileUI()
  const compactLandscape = isMobile && !isPortrait

  const [nameDraft, setNameDraft] = useState(playerName)
  const [seedDraft, setSeedDraft] = useState(seed)
  const [lapsDraft, setLapsDraft] = useState(laps)
  const [codeDraft, setCodeDraft] = useState(inviteCode || '')
  const [copied, setCopied] = useState(false)
  const [busy, setBusy] = useState(false)

  const isOnline = serverStatus === 'online'

  const validateName = () => {
    const clean = nameDraft.trim()
    if (!clean) {
      setRoomError('Enter a driver name (1–16 characters) first.')
      return null
    }
    setPlayerName(clean)
    return clean
  }

  const handleCreateRoom = async () => {
    const cleanName = validateName()
    if (!cleanName) return
    const cleanSeed = seedDraft.trim() || 'WASTELAND-1'
    setSeed(cleanSeed)
    setLaps(lapsDraft)
    setRoomError('')
    setBusy(true)
    sound.unlock()
    const res = await createRoom(cleanName, cleanSeed, lapsDraft)
    if (res?.ok && res?.room) {
      applyRoomUpdate(res.room, socket.id)
    } else if (res?.message) {
      setRoomError(res.message)
    }
    setBusy(false)
  }

  const handleJoinRoom = async (e) => {
    e?.preventDefault()
    const cleanName = validateName()
    if (!cleanName) return
    const cleanCode = codeDraft.trim().toUpperCase()
    if (cleanCode.length < 4) {
      setRoomError('Enter a valid 4-character room code.')
      return
    }
    setRoomError('')
    setBusy(true)
    sound.unlock()
    const res = await joinRoom(cleanCode, cleanName)
    if (res?.ok && res?.room) {
      applyRoomUpdate(res.room, socket.id)
    } else if (res?.message) {
      setRoomError(res.message)
    }
    setBusy(false)
  }

  const handleCopyInvite = async () => {
    if (!roomCode) return
    const url = `${window.location.origin}${window.location.pathname}?room=${roomCode}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this invite link:', url)
    }
  }

  const handleLeaveOrBack = () => {
    if (roomCode) leaveRoom()
    returnToMenu('home')
  }

  const handleStartRace = () => {
    sound.unlock()
    requestRaceStart(seed, laps)
  }

  return (
    <HubShell activeTab="multiplayer">
      <div
        style={{
          width: '100%',
          maxWidth: roomCode ? 720 : '100%',
          background:
            'linear-gradient(165deg, rgba(28, 23, 20, 0.95) 0%, rgba(18, 15, 13, 0.97) 100%)',
          border: `1.5px solid ${THEME.borderStrong}`,
          borderTop: `3.5px solid ${THEME.nitroBright}`,
          borderRadius: 8,
          padding: compactLandscape ? '15px 18px' : '28px 32px',
          boxShadow: '0 22px 52px rgba(0, 0, 0, 0.65)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: compactLandscape ? 10 : 18,
          }}
        >
          <div>
            <div
              style={{
                fontSize: compactLandscape ? 11 : 12.5,
                fontWeight: 800,
                letterSpacing: 1.8,
                color: THEME.nitroBright,
                textTransform: 'uppercase',
              }}
            >
              Online 1v1 Multiplayer
            </div>
            <h2
              style={{
                margin: '3px 0 0',
                fontSize: compactLandscape ? 21 : 30,
                fontWeight: 900,
                letterSpacing: 0.9,
              }}
            >
              {roomCode ? `ROOM ${roomCode}` : '1V1 HEAD-TO-HEAD LOBBY'}
            </h2>
          </div>

          <span
            style={{
              fontSize: compactLandscape ? 12.5 : 14,
              fontWeight: 700,
              color: isOnline ? '#86EFAC' : THEME.amberSoft,
            }}
          >
            {isOnline
              ? '● Live Race Server Connected'
              : '● Server Offline — Start backend or race Solo'}
          </span>
        </div>

        {roomError && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 5,
              background: 'rgba(220, 38, 38, 0.16)',
              border: `1.5px solid ${THEME.danger}`,
              color: THEME.dangerSoft,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {roomError}
          </div>
        )}

        {opponentLeftNotice && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 5,
              background: 'rgba(245, 158, 11, 0.16)',
              border: `1.5px solid ${THEME.amber}`,
              color: THEME.amberSoft,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {opponentLeftNotice}
          </div>
        )}

        {!roomCode ? (
          <>
            {/* Driver Callsign Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginBottom: compactLandscape ? 11 : 18,
                flexWrap: 'wrap',
              }}
            >
              <label
                htmlFor="lobby-driver-name"
                style={{ ...labelStyle, marginBottom: 0, whiteSpace: 'nowrap' }}
              >
                Driver Callsign
              </label>
              <input
                id="lobby-driver-name"
                name="lobbyDriverName"
                type="text"
                maxLength={16}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="wr-input"
                style={{
                  ...inputStyle,
                  maxWidth: 280,
                  padding: compactLandscape ? '8px 12px' : '11px 14px',
                }}
              />
            </div>

            {/* 2-Column Split: Join Existing Room vs. Host New Room */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: isPortrait ? '1fr' : '0.92fr 1.08fr',
                gap: compactLandscape ? 14 : 22,
                marginBottom: compactLandscape ? 12 : 20,
              }}
            >
              {/* Left: Join with Room Code */}
              <form
                onSubmit={handleJoinRoom}
                style={{
                  padding: compactLandscape ? 13 : 20,
                  borderRadius: 6,
                  background: THEME.surfaceInset,
                  border: `1.5px solid ${THEME.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <label htmlFor="lobby-room-code" style={labelStyle}>
                    Join Friend&apos;s Room
                  </label>
                  <p
                    style={{
                      margin: '0 0 12px',
                      fontSize: compactLandscape ? 12.5 : 14,
                      color: THEME.textMuted,
                      lineHeight: 1.45,
                    }}
                  >
                    Paste a 4-character room code or open an invite link.
                  </p>
                  <input
                    id="lobby-room-code"
                    name="roomCode"
                    type="text"
                    maxLength={6}
                    placeholder="CODE (e.g. K7QF)"
                    value={codeDraft}
                    onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                    className="wr-input"
                    style={{
                      ...inputStyle,
                      fontSize: compactLandscape ? 15 : 17,
                      letterSpacing: 3,
                      fontWeight: 900,
                      textTransform: 'uppercase',
                      textAlign: 'center',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="wr-btn"
                  disabled={!isOnline || busy}
                  style={{
                    ...primaryBtn,
                    background:
                      'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
                    borderColor: 'rgba(186, 230, 253, 0.5)',
                    boxShadow: '0 6px 18px rgba(2, 132, 199, 0.34)',
                    opacity: !isOnline || busy ? 0.45 : 1,
                    cursor: !isOnline || busy ? 'not-allowed' : 'pointer',
                  }}
                >
                  Join 1v1 Room
                </button>
              </form>

              {/* Right: Host a New Room */}
              <div
                style={{
                  padding: compactLandscape ? 13 : 20,
                  borderRadius: 6,
                  background: THEME.surfaceInset,
                  border: `1.5px solid ${THEME.border}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 13,
                }}
              >
                <div>
                  <label htmlFor="lobby-seed" style={labelStyle}>
                    Host New Room (Circuit &amp; Laps)
                  </label>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <input
                      id="lobby-seed"
                      name="lobbySeed"
                      type="text"
                      maxLength={24}
                      value={seedDraft}
                      onChange={(e) => setSeedDraft(e.target.value)}
                      className="wr-input"
                      style={{
                        ...inputStyle,
                        flex: 1,
                        padding: compactLandscape ? '8px 11px' : '11px 14px',
                      }}
                    />
                    <button
                      type="button"
                      className="wr-btn"
                      onClick={() =>
                        setSeedDraft(
                          `DUNE-${Math.floor(100 + Math.random() * 900)}`,
                        )
                      }
                      style={secondaryBtn}
                    >
                      Random
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      gap: 6,
                      marginBottom: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    {TRACK_CATALOG.map(({ id: preset }) => {
                      const active = seedDraft === preset
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSeedDraft(preset)}
                          style={{
                            padding: compactLandscape ? '5px 9px' : '6px 10px',
                            borderRadius: 4,
                            border: active
                              ? `1.5px solid ${THEME.rustBright}`
                              : `1px solid ${THEME.border}`,
                            background: active
                              ? 'rgba(234, 88, 12, 0.24)'
                              : THEME.surface,
                            color: active ? '#FFFFFF' : THEME.textMuted,
                            fontSize: compactLandscape ? 10.5 : 11.5,
                            fontWeight: 800,
                            cursor: 'pointer',
                          }}
                        >
                          {preset}
                        </button>
                      )
                    })}
                  </div>

                  <div style={segmentedWrap}>
                    {[1, 2, 3, 5].map((count, idx) => {
                      const active = lapsDraft === count
                      return (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setLapsDraft(count)}
                          style={{
                            flex: 1,
                            padding: compactLandscape ? '8px 0' : '11px 0',
                            border: 'none',
                            borderLeft:
                              idx > 0
                                ? `1.5px solid ${THEME.borderStrong}`
                                : 'none',
                            background: active
                              ? THEME.surfaceElevated
                              : 'transparent',
                            color: active ? THEME.amberSoft : THEME.textMuted,
                            fontSize: compactLandscape ? 12 : 13.5,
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

                <button
                  type="button"
                  className="wr-btn"
                  disabled={!isOnline || busy}
                  onClick={handleCreateRoom}
                  style={{
                    ...primaryBtn,
                    opacity: !isOnline || busy ? 0.45 : 1,
                    cursor: !isOnline || busy ? 'not-allowed' : 'pointer',
                  }}
                >
                  Create 1v1 Room
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="wr-btn"
                onClick={handleLeaveOrBack}
                style={{ ...whiteBtn, flex: 1 }}
              >
                ← Back to Home
              </button>
              {!isOnline && (
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() => returnToMenu('singleplayer')}
                  style={{ ...primaryBtn, flex: 1 }}
                >
                  Play Offline Solo Instead
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Active Room Waiting Area */}
            <div
              style={{
                padding: compactLandscape ? 14 : 20,
                borderRadius: 6,
                background: THEME.surfaceInset,
                border: `1.5px solid ${THEME.border}`,
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 15,
                  paddingBottom: 13,
                  borderBottom: `1px solid ${THEME.border}`,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 800,
                      letterSpacing: 1.3,
                      color: THEME.sand,
                    }}
                  >
                    CIRCUIT &amp; LAPS
                  </div>
                  <strong style={{ fontSize: 18, color: THEME.text }}>
                    {seed} · {laps} {laps === 1 ? 'Lap' : 'Laps'}
                  </strong>
                </div>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={handleCopyInvite}
                  style={{
                    ...secondaryBtn,
                    padding: '10px 16px',
                    borderColor: copied ? THEME.success : THEME.nitroBright,
                    background: copied
                      ? 'rgba(34, 197, 94, 0.2)'
                      : 'rgba(2, 132, 199, 0.2)',
                    color: copied ? '#86EFAC' : '#BAE6FD',
                  }}
                >
                  {copied ? 'Copied Invite Link!' : 'Copy Invite Link'}
                </button>
              </div>

              <div style={{ ...labelStyle, marginBottom: 8 }}>
                Starting Grid ({roomPlayers.length} / 2)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {roomPlayers.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 15px',
                      borderRadius: 5,
                      background: THEME.surfaceElevated,
                      border: `1.5px solid ${
                        p.id === mySocketId ? THEME.rustBright : THEME.border
                      }`,
                      fontSize: 15,
                    }}
                  >
                    <span>
                      <strong style={{ color: '#FFFFFF' }}>{p.name}</strong>
                      {p.id === mySocketId ? (
                        <span style={{ color: THEME.amberSoft }}> (You)</span>
                      ) : (
                        ''
                      )}
                    </span>
                    <span
                      style={{
                        color: THEME.textMuted,
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      {p.slot === 0 ? 'Host · Left Grid' : 'Guest · Right Grid'}
                    </span>
                  </div>
                ))}
                {roomPlayers.length < 2 && (
                  <div
                    style={{
                      padding: '13px 15px',
                      borderRadius: 5,
                      border: `1.5px dashed ${THEME.borderStrong}`,
                      color: THEME.textMuted,
                      fontSize: 14.5,
                      textAlign: 'center',
                    }}
                  >
                    Waiting for opponent to join via link or code{' '}
                    <strong style={{ color: THEME.amberSoft }}>{roomCode}</strong>...
                  </div>
                )}
              </div>
            </div>

            {isHost ? (
              <button
                type="button"
                className="wr-btn"
                disabled={roomPlayers.length < 2}
                onClick={handleStartRace}
                style={{
                  ...primaryBtn,
                  marginBottom: 12,
                  opacity: roomPlayers.length < 2 ? 0.48 : 1,
                  cursor: roomPlayers.length < 2 ? 'not-allowed' : 'pointer',
                }}
              >
                {roomPlayers.length < 2
                  ? 'Waiting for 2nd Player...'
                  : 'Start 1v1 Race'}
              </button>
            ) : (
              <div
                style={{
                  textAlign: 'center',
                  padding: '13px 15px',
                  marginBottom: 12,
                  borderRadius: 5,
                  background: THEME.surfaceElevated,
                  border: `1.5px solid ${THEME.borderStrong}`,
                  color: THEME.amberSoft,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                Connected! Waiting for host to start the race...
              </div>
            )}

            <button
              type="button"
              className="wr-btn"
              onClick={handleLeaveOrBack}
              style={whiteBtn}
            >
              Leave Room
            </button>
          </>
        )}
      </div>
    </HubShell>
  )
}
