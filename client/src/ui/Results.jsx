import { sound } from '../audio/sound'
import { leaveRoom } from '../net/socket'
import { getBestKey, useGameStore } from '../state/store'
import {
  COLORS,
  cardStyle,
  overlayBackdrop,
  primaryBtn,
  secondaryBtn,
  whiteBtn,
} from './styles'

function formatOrdinal(n) {
  if (n === 1) return '1st'
  if (n === 2) return '2nd'
  if (n === 3) return '3rd'
  return `${n}th`
}

export default function Results() {
  const mode = useGameStore((s) => s.mode)
  const playerName = useGameStore((s) => s.playerName)
  const mySocketId = useGameStore((s) => s.mySocketId)
  const seed = useGameStore((s) => s.seed)
  const laps = useGameStore((s) => s.laps)
  const soloMode = useGameStore((s) => s.soloMode)
  const lastFinishTime = useGameStore((s) => s.lastFinishTime)
  const isNewBest = useGameStore((s) => s.isNewBest)
  const bestTimes = useGameStore((s) => s.bestTimes)
  const activeGhosts = useGameStore((s) => s.activeGhosts)
  const multiplayerStandings = useGameStore((s) => s.multiplayerStandings)
  const roomPlayers = useGameStore((s) => s.roomPlayers)
  const opponentLeftNotice = useGameStore((s) => s.opponentLeftNotice)
  const lastRecordedRun = useGameStore((s) => s.lastRecordedRun)
  const restartRace = useGameStore((s) => s.restartRace)
  const returnToLobby = useGameStore((s) => s.returnToLobby)
  const returnToMenu = useGameStore((s) => s.returnToMenu)

  const bestKey = getBestKey(seed, laps)
  const bestForSeed =
    bestTimes[bestKey] ?? (laps === 2 ? bestTimes[seed] : undefined)
  const isRecordMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('record') === 'true'

  let standings = []
  if (mode === 'multiplayer') {
    standings =
      multiplayerStandings.length > 0
        ? multiplayerStandings.map((p) => ({
            id: p.id,
            name: p.id === mySocketId ? `${p.name} (You)` : p.name,
            time: p.time,
            finished: p.finished,
            isPlayer: p.id === mySocketId,
          }))
        : [
            {
              id: 'player',
              name: `${playerName} (You)`,
              time: lastFinishTime,
              finished: true,
              isPlayer: true,
            },
          ]
  } else if (soloMode === 'ghosts' && lastFinishTime !== null) {
    standings = [
      {
        id: 'player',
        name: `${playerName} (You)`,
        time: lastFinishTime,
        finished: true,
        isPlayer: true,
      },
      ...activeGhosts.map((g) => ({
        id: g.id,
        name: g.name,
        time: g.finishTime,
        finished: true,
        isPlayer: false,
      })),
    ].sort((a, b) => a.time - b.time)
  }

  const playerRank = standings.findIndex((r) => r.isPlayer) + 1

  const handleDownloadGhost = () => {
    if (!lastRecordedRun) return
    const blob = new Blob([JSON.stringify(lastRecordedRun)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ghost-${seed.toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={overlayBackdrop}>
      <div style={{ ...cardStyle, maxWidth: 440, textAlign: 'center' }}>
        <div
          style={{
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 2.2,
            color: COLORS.rust,
            textTransform: 'uppercase',
          }}
        >
          {standings.length > 1 && playerRank > 0
            ? `Finished ${formatOrdinal(playerRank)} of ${standings.length}`
            : 'Finish Line Reached'}
        </div>
        <h2 style={{ margin: '4px 0 4px', fontSize: 28, fontWeight: 900, letterSpacing: 1 }}>
          RACE COMPLETE
        </h2>
        <div style={{ fontSize: 13, color: COLORS.inkMuted, marginBottom: 15 }}>
          Driver: <strong>{playerName}</strong> · Track: <strong>{seed}</strong>{' '}
          ({laps} {laps === 1 ? 'Lap' : 'Laps'})
        </div>

        {opponentLeftNotice && (
          <div
            style={{
              marginBottom: 12,
              padding: '8px 10px',
              borderRadius: 3,
              background: '#FEF3C7',
              border: `2px solid ${COLORS.ink}`,
              color: COLORS.ink,
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {opponentLeftNotice}
          </div>
        )}

        <div
          style={{
            padding: '14px 14px',
            borderRadius: 3,
            background: COLORS.white,
            border: `2px solid ${COLORS.ink}`,
            marginBottom: 14,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, color: COLORS.inkMuted, letterSpacing: 1.2 }}>
            FINAL TIME
          </div>
          <div
            style={{
              fontSize: 38,
              fontWeight: 900,
              fontFamily: 'ui-monospace, Consolas, monospace',
              margin: '4px 0',
              color: COLORS.ink,
            }}
          >
            {lastFinishTime !== null ? `${lastFinishTime.toFixed(2)} s` : '--'}
          </div>
          {isNewBest && (
            <div
              style={{
                display: 'inline-block',
                padding: '3px 10px',
                borderRadius: 2,
                background: COLORS.espresso,
                color: COLORS.paper,
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1,
                marginBottom: 6,
              }}
            >
              NEW PERSONAL BEST!
            </div>
          )}
          {bestForSeed !== undefined && (
            <div style={{ fontSize: 12.5, color: COLORS.inkMuted }}>
              Personal Best ({seed}, {laps}L):{' '}
              <strong style={{ color: COLORS.ink }}>
                {bestForSeed.toFixed(2)} s
              </strong>
            </div>
          )}
        </div>

        {standings.length > 0 && (
          <div
            style={{
              marginBottom: 16,
              borderRadius: 3,
              border: `2px solid ${COLORS.ink}`,
              overflow: 'hidden',
              textAlign: 'left',
            }}
          >
            {standings.map((row, idx) => (
              <div
                key={row.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  fontSize: 13,
                  borderTop: idx > 0 ? `1.5px solid ${COLORS.ink}` : 'none',
                  background: row.isPlayer
                    ? COLORS.espresso
                    : idx % 2 === 0
                      ? COLORS.white
                      : COLORS.paperDark,
                  color: row.isPlayer ? COLORS.paper : COLORS.ink,
                  fontWeight: row.isPlayer ? 800 : 600,
                }}
              >
                <span>
                  <strong style={{ marginRight: 8 }}>
                    {formatOrdinal(idx + 1)}
                  </strong>
                  {row.name}
                </span>
                <span style={{ fontFamily: 'ui-monospace, Consolas, monospace' }}>
                  {row.finished && row.time !== null
                    ? `${row.time.toFixed(2)} s`
                    : 'Racing...'}
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mode === 'multiplayer' ? (
            <button
              type="button"
              className="wr-btn"
              onClick={returnToLobby}
              style={primaryBtn}
            >
              {roomPlayers.length >= 2
                ? 'Rematch (Back to Lobby)'
                : 'Back to Lobby'}
            </button>
          ) : (
            <button
              type="button"
              className="wr-btn"
              onClick={() => {
                sound.unlock()
                restartRace()
              }}
              style={primaryBtn}
            >
              Race Again
            </button>
          )}
          {mode === 'solo' && isRecordMode && lastRecordedRun && (
            <button
              type="button"
              className="wr-btn"
              onClick={handleDownloadGhost}
              style={secondaryBtn}
            >
              Download Ghost JSON ({lastRecordedRun.frames.length} frames)
            </button>
          )}
          <button
            type="button"
            className="wr-btn"
            onClick={() => {
              if (mode === 'multiplayer') leaveRoom()
              returnToMenu()
            }}
            style={whiteBtn}
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  )
}
