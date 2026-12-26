import { useState } from 'react'
import { sound } from '../audio/sound'
import {
  createRoom,
  joinRoom,
  leaveRoom,
  requestRaceStart,
  socket,
} from '../net/socket'
import { useGameStore } from '../state/store'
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

  const handleBackToMenu = () => {
    if (roomCode) leaveRoom()
    returnToMenu()
  }

  const handleStartRace = () => {
    sound.unlock()
    requestRaceStart(seed, laps)
  }

  return (
    <div style={overlayBackdrop}>
      <div style={{ ...cardStyle, maxWidth: 460 }}>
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
            Online 1v1 Multiplayer
          </div>
          <h2
            style={{
              margin: '4px 0 4px',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1.2,
            }}
          >
            {roomCode ? `ROOM ${roomCode}` : '1V1 LOBBY'}
          </h2>
          <div style={{ fontSize: 12.5, color: COLORS.inkMuted }}>
            {isOnline
              ? 'Connected to live race server'
              : 'Server offline — start server or play Solo mode'}
          </div>
        </div>

        {roomError && (
          <div
            style={{
              marginBottom: 12,
              padding: '9px 12px',
              borderRadius: 3,
              background: '#FEE2E2',
              border: `2px solid ${COLORS.danger}`,
              color: COLORS.danger,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {roomError}
          </div>
        )}

        {opponentLeftNotice && (
          <div
            style={{
              marginBottom: 12,
              padding: '9px 12px',
              borderRadius: 3,
              background: '#FEF3C7',
              border: `2px solid ${COLORS.ink}`,
              color: COLORS.ink,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {opponentLeftNotice}
          </div>
        )}

        {!roomCode ? (
          <>
            <div style={{ marginBottom: 13 }}>
              <label htmlFor="lobby-driver-name" style={labelStyle}>
                Driver Name
              </label>
              <input
                id="lobby-driver-name"
                name="lobbyDriverName"
                type="text"
                maxLength={16}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="wr-input"
                style={inputStyle}
              />
            </div>

            {/* Join existing room */}
            <form
              onSubmit={handleJoinRoom}
              style={{
                padding: 12,
                borderRadius: 3,
                background: COLORS.paperDark,
                border: `2px solid ${COLORS.ink}`,
                marginBottom: 12,
              }}
            >
              <label htmlFor="lobby-room-code" style={labelStyle}>
                Join with Room Code
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="lobby-room-code"
                  name="roomCode"
                  type="text"
                  maxLength={6}
                  placeholder="e.g. K7QF"
                  value={codeDraft}
                  onChange={(e) => setCodeDraft(e.target.value.toUpperCase())}
                  className="wr-input"
                  style={{
                    ...inputStyle,
                    flex: 1,
                    letterSpacing: 2.5,
                    fontWeight: 800,
                    textTransform: 'uppercase',
                  }}
                />
                <button
                  type="submit"
                  className="wr-btn"
                  disabled={!isOnline || busy}
                  style={{
                    ...primaryBtn,
                    width: 'auto',
                    padding: '9px 16px',
                    opacity: !isOnline || busy ? 0.55 : 1,
                  }}
                >
                  Join
                </button>
              </div>
            </form>

            {/* Host a new room */}
            <div
              style={{
                padding: 12,
                borderRadius: 3,
                background: COLORS.white,
                border: `2px solid ${COLORS.ink}`,
                marginBottom: 14,
              }}
            >
              <label htmlFor="lobby-seed" style={labelStyle}>
                Host a New Room (Circuit &amp; Laps)
              </label>
              <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                <input
                  id="lobby-seed"
                  name="lobbySeed"
                  type="text"
                  maxLength={24}
                  value={seedDraft}
                  onChange={(e) => setSeedDraft(e.target.value)}
                  className="wr-input"
                  style={{ ...inputStyle, flex: 1 }}
                />
                <button
                  type="button"
                  className="wr-btn"
                  onClick={() =>
                    setSeedDraft(`DUNE-${Math.floor(100 + Math.random() * 900)}`)
                  }
                  style={secondaryBtn}
                >
                  Random
                </button>
              </div>

              <div style={{ display: 'flex', gap: 5, marginBottom: 9, flexWrap: 'wrap' }}>
                {['WASTELAND-1', 'REDLINE-GP', 'SWITCHBACK'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSeedDraft(preset)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: 2,
                      border: `1.5px solid ${COLORS.ink}`,
                      background: seedDraft === preset ? COLORS.ink : COLORS.paper,
                      color: seedDraft === preset ? COLORS.paper : COLORS.ink,
                      fontSize: 10.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div style={{ ...segmentedWrap, marginBottom: 10 }}>
                {[1, 2, 3, 5].map((count, idx) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setLapsDraft(count)}
                    style={{
                      flex: 1,
                      padding: '6px 0',
                      border: 'none',
                      borderLeft: idx > 0 ? `2px solid ${COLORS.ink}` : 'none',
                      background:
                        lapsDraft === count ? COLORS.espresso : COLORS.paper,
                      color: lapsDraft === count ? COLORS.paper : COLORS.ink,
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    {count} {count === 1 ? 'LAP' : 'LAPS'}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="wr-btn"
                disabled={!isOnline || busy}
                onClick={handleCreateRoom}
                style={{
                  ...primaryBtn,
                  background: COLORS.espresso,
                  opacity: !isOnline || busy ? 0.55 : 1,
                }}
              >
                Create 1v1 Room
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Active Room Waiting Area */}
            <div
              style={{
                padding: 14,
                borderRadius: 3,
                background: COLORS.white,
                border: `2px solid ${COLORS.ink}`,
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 12,
                  paddingBottom: 10,
                  borderBottom: `1.5px solid ${COLORS.ink}`,
                }}
              >
                <div>
                  <div style={{ fontSize: 10.5, fontWeight: 800, color: COLORS.inkMuted }}>
                    TRACK &amp; LAPS
                  </div>
                  <strong style={{ fontSize: 15 }}>
                    {seed} · {laps} {laps === 1 ? 'Lap' : 'Laps'}
                  </strong>
                </div>
                <button
                  type="button"
                  className="wr-btn"
                  onClick={handleCopyInvite}
                  style={{
                    ...secondaryBtn,
                    padding: '7px 11px',
                    fontSize: 11.5,
                    background: copied ? '#DCFCE7' : COLORS.paper,
                    color: copied ? COLORS.success : COLORS.ink,
                  }}
                >
                  {copied ? 'Copied Link!' : 'Copy Invite Link'}
                </button>
              </div>

              <div style={{ ...labelStyle, marginBottom: 6 }}>
                Players ({roomPlayers.length} / 2)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {roomPlayers.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 2,
                      background: COLORS.paper,
                      border: `1.5px solid ${COLORS.ink}`,
                      fontSize: 13,
                    }}
                  >
                    <span>
                      <strong>{p.name}</strong>
                      {p.id === mySocketId ? ' (You)' : ''}
                    </span>
                    <span style={{ color: COLORS.inkMuted, fontSize: 12, fontWeight: 600 }}>
                      {p.slot === 0 ? 'Host · Left Grid' : 'Guest · Right Grid'}
                    </span>
                  </div>
                ))}
                {roomPlayers.length < 2 && (
                  <div
                    style={{
                      padding: '9px 10px',
                      borderRadius: 2,
                      border: `1.5px dashed ${COLORS.ink}`,
                      color: COLORS.inkMuted,
                      fontSize: 12.5,
                      textAlign: 'center',
                    }}
                  >
                    Waiting for opponent to join via link or code{' '}
                    <strong>{roomCode}</strong>...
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
                  marginBottom: 10,
                  opacity: roomPlayers.length < 2 ? 0.5 : 1,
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
                  padding: '10px 12px',
                  marginBottom: 10,
                  borderRadius: 3,
                  background: COLORS.paperDark,
                  border: `2px solid ${COLORS.ink}`,
                  color: COLORS.ink,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Connected! Waiting for host to start the race...
              </div>
            )}
          </>
        )}

        <button
          type="button"
          className="wr-btn"
          onClick={handleBackToMenu}
          style={whiteBtn}
        >
          {roomCode ? 'Leave Room' : 'Back to Menu'}
        </button>
      </div>
    </div>
  )
}
