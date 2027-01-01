import { sound } from '../audio/sound'
import { leaveRoom } from '../net/socket'
import { getBestKey, useGameStore } from '../state/store'
import {
  THEME,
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
      <div
        style={{
          ...cardStyle,
          maxWidth: 'min(92vw, 590px)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 12.5,
            fontWeight: 900,
            letterSpacing: 2.2,
            color: playerRank === 1 ? THEME.amberSoft : THEME.rustBright,
            textTransform: 'uppercase',
          }}
        >
          {standings.length > 1 && playerRank > 0
            ? `Finished ${formatOrdinal(playerRank)} of ${standings.length}`
            : 'Finish Line Reached'}
        </div>
        <h2
          style={{
            margin: '4px 0 6px',
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: 1.2,
          }}
        >
          RACE COMPLETE
        </h2>
        <div style={{ fontSize: 14.5, color: THEME.textMuted, marginBottom: 18 }}>
          Driver: <strong style={{ color: THEME.text }}>{playerName}</strong> ·
          Track: <strong style={{ color: THEME.sand }}>{seed}</strong> ({laps}{' '}
          {laps === 1 ? 'Lap' : 'Laps'})
        </div>

        {opponentLeftNotice && (
          <div
            style={{
              marginBottom: 15,
              padding: '10px 13px',
              borderRadius: 5,
              background: 'rgba(245, 158, 11, 0.16)',
              border: `1.5px solid ${THEME.amber}`,
              color: THEME.amberSoft,
              fontSize: 13.5,
              fontWeight: 700,
            }}
          >
            {opponentLeftNotice}
          </div>
        )}

        {/* Final Time Telemetry Box */}
        <div
          style={{
            padding: '18px 18px',
            borderRadius: 6,
            background: THEME.surfaceInset,
            border: `1.5px solid ${THEME.borderStrong}`,
            marginBottom: 18,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: THEME.sand,
              letterSpacing: 1.6,
            }}
          >
            FINAL TIME
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 900,
              fontFamily: 'ui-monospace, Consolas, monospace',
              margin: '6px 0',
              color: '#FFFFFF',
            }}
          >
            {lastFinishTime !== null ? `${lastFinishTime.toFixed(2)} s` : '--'}
          </div>
          {isNewBest && (
            <div
              style={{
                display: 'inline-block',
                padding: '5px 14px',
                borderRadius: 4,
                background: 'rgba(14, 165, 233, 0.24)',
                border: `1.5px solid ${THEME.nitroBright}`,
                color: '#BAE6FD',
                fontSize: 12.5,
                fontWeight: 900,
                letterSpacing: 1.2,
                marginBottom: 8,
              }}
            >
              ★ NEW PERSONAL BEST!
            </div>
          )}
          {bestForSeed !== undefined && (
            <div style={{ fontSize: 14, color: THEME.textMuted }}>
              Personal Best ({seed}, {laps}L):{' '}
              <strong style={{ color: THEME.text }}>
                {bestForSeed.toFixed(2)} s
              </strong>
            </div>
          )}
        </div>

        {/* Podium / 1v1 Standings Table */}
        {standings.length > 0 && (
          <div
            style={{
              marginBottom: 20,
              borderRadius: 6,
              border: `1.5px solid ${THEME.borderStrong}`,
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
                  alignItems: 'center',
                  padding: '12px 16px',
                  fontSize: 15,
                  borderTop: idx > 0 ? `1px solid ${THEME.border}` : 'none',
                  background: row.isPlayer
                    ? 'linear-gradient(90deg, rgba(234, 88, 12, 0.34) 0%, rgba(139, 49, 18, 0.22) 100%)'
                    : idx % 2 === 0
                      ? THEME.surfaceInset
                      : THEME.surfaceElevated,
                  color: row.isPlayer ? '#FFFFFF' : THEME.text,
                  fontWeight: row.isPlayer ? 800 : 600,
                }}
              >
                <span>
                  <strong
                    style={{
                      marginRight: 10,
                      color: idx === 0 ? THEME.amberSoft : THEME.sand,
                    }}
                  >
                    {formatOrdinal(idx + 1)}
                  </strong>
                  {row.name}
                </span>
                <span
                  style={{
                    fontFamily: 'ui-monospace, Consolas, monospace',
                    color: row.finished ? '#FFFFFF' : THEME.textMuted,
                  }}
                >
                  {row.finished && row.time !== null
                    ? `${row.time.toFixed(2)} s`
                    : 'Racing...'}
                </span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
              returnToMenu('home')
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
