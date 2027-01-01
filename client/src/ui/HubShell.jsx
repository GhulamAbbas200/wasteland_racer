import { sound } from '../audio/sound'
import { useMobileUI } from '../game/touchInput'
import { leaveRoom } from '../net/socket'
import { useGameStore } from '../state/store'
import { THEME } from './styles'

const TABS = [
  { id: 'home', label: 'HOME' },
  { id: 'singleplayer', label: 'SINGLE PLAYER' },
  { id: 'multiplayer', label: 'MULTIPLAYER' },
  { id: 'tutorial', label: 'TUTORIAL' },
  { id: 'options', label: 'OPTIONS' },
]

/**
 * Shared Wasteland Dark dashboard shell used by Menu and 1v1 Lobby.
 * Uses generous screen real estate (~74% width on PC, ~94% on Mobile) while keeping
 * the right ~26% clear on wide screens so the live 3D desert canyon & Water Tower shine through.
 */
export default function HubShell({ activeTab, children }) {
  const gameState = useGameStore((s) => s.gameState)
  const roomCode = useGameStore((s) => s.roomCode)
  const playerName = useGameStore((s) => s.playerName)
  const muted = useGameStore((s) => s.muted)
  const bestTimes = useGameStore((s) => s.bestTimes)
  const serverStatus = useGameStore((s) => s.serverStatus)
  const setMenuTab = useGameStore((s) => s.setMenuTab)
  const openLobby = useGameStore((s) => s.openLobby)
  const returnToMenu = useGameStore((s) => s.returnToMenu)
  const setShowHelp = useGameStore((s) => s.setShowHelp)
  const toggleMute = useGameStore((s) => s.toggleMute)

  const { isMobile, isPortrait } = useMobileUI()
  const compactLandscape = isMobile && !isPortrait
  const pbCount = Object.keys(bestTimes || {}).length

  const handleSelectTab = (tabId) => {
    sound.unlock()
    if (tabId === 'tutorial') {
      setShowHelp(true)
      return
    }
    if (tabId === 'multiplayer') {
      if (gameState !== 'lobby') {
        openLobby()
      }
      return
    }
    if (gameState === 'lobby') {
      if (roomCode) leaveRoom()
      returnToMenu(tabId)
    } else {
      setMenuTab(tabId)
    }
  }

  const statusColor =
    serverStatus === 'online'
      ? '#22C55E'
      : serverStatus === 'connecting'
        ? '#F59E0B'
        : '#94A3B8'

  const statusText =
    serverStatus === 'online'
      ? '1v1 Online'
      : serverStatus === 'connecting'
        ? 'Connecting...'
        : 'Offline (Solo)'

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: THEME.text,
        overflowY: 'auto',
        overflowX: 'hidden',
        background: isPortrait
          ? 'linear-gradient(180deg, rgba(16, 13, 11, 0.92) 0%, rgba(22, 18, 15, 0.85) 70%, rgba(16, 13, 11, 0.93) 100%)'
          : 'linear-gradient(104deg, rgba(15, 12, 10, 0.95) 0%, rgba(24, 19, 16, 0.9) 52%, rgba(22, 18, 15, 0.52) 74%, rgba(16, 13, 11, 0.1) 100%)',
        paddingTop: compactLandscape
          ? 'max(10px, env(safe-area-inset-top, 10px))'
          : 'max(18px, clamp(18px, 2.5vh, 30px))',
        paddingBottom: compactLandscape
          ? 'max(10px, env(safe-area-inset-bottom, 10px))'
          : 'max(16px, clamp(16px, 2.2vh, 26px))',
        paddingLeft: compactLandscape
          ? 'max(18px, calc(env(safe-area-inset-left, 0px) + 18px))'
          : isPortrait
            ? 'max(16px, calc(env(safe-area-inset-left, 0px) + 16px))'
            : 'clamp(26px, 3.4vw, 56px)',
        paddingRight: compactLandscape
          ? 'max(18px, calc(env(safe-area-inset-right, 0px) + 18px))'
          : isPortrait
            ? 'max(16px, calc(env(safe-area-inset-right, 0px) + 16px))'
            : 'clamp(26px, 3.4vw, 56px)',
      }}
    >
      {/* Decorative Wasteland diagonal geometric accent bands */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 800"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      >
        <polygon
          points="0,0 280,0 590,800 310,800"
          fill="rgba(200, 75, 32, 0.085)"
        />
        <polygon
          points="340,0 415,0 725,800 650,800"
          fill="rgba(212, 168, 106, 0.048)"
        />
        <polygon
          points="-90,300 50,300 260,800 120,800"
          fill="rgba(200, 75, 32, 0.06)"
        />
      </svg>

      {/* Top Navigation Bar + Driver Profile Pill */}
      <header
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: compactLandscape ? 12 : 20,
          flexWrap: isPortrait ? 'wrap' : 'nowrap',
          paddingBottom: compactLandscape ? 8 : 14,
          borderBottom: '1px solid rgba(212, 168, 106, 0.18)',
        }}
      >
        {/* Brand Title + Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: compactLandscape ? 12 : 24,
            flexWrap: 'wrap',
            minWidth: 0,
          }}
        >
          {/* Game Emblem */}
          <button
            type="button"
            onClick={() => handleSelectTab('home')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              color: THEME.text,
              textAlign: 'left',
            }}
          >
            <span
              style={{
                width: compactLandscape ? 30 : 38,
                height: compactLandscape ? 30 : 38,
                borderRadius: 5,
                background: `linear-gradient(135deg, ${THEME.rustBright} 0%, ${THEME.rustDeep} 100%)`,
                border: '1px solid rgba(254, 215, 170, 0.55)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: compactLandscape ? 15 : 18,
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(200, 75, 32, 0.45)',
              }}
            >
              W
            </span>
            {!compactLandscape && (
              <div>
                <div
                  style={{
                    fontSize: 'clamp(15px, 1.25vw, 18px)',
                    fontWeight: 900,
                    letterSpacing: 2.2,
                    lineHeight: 1.05,
                    color: THEME.text,
                  }}
                >
                  WASTELAND
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 3.4,
                    color: THEME.sand,
                  }}
                >
                  RACER
                </div>
              </div>
            )}
          </button>

          {/* Horizontal Tab Strip */}
          <nav
            aria-label="Game Navigation"
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: compactLandscape ? 6 : 10,
              maxWidth: '100%',
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="wr-btn"
                  onClick={() => handleSelectTab(tab.id)}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    padding: compactLandscape
                      ? '8px 14px'
                      : isPortrait
                        ? '9px 14px'
                        : '11px 22px',
                    borderRadius: 4,
                    border: active
                      ? '1px solid rgba(254, 215, 170, 0.7)'
                      : `1.5px solid ${THEME.border}`,
                    background: active
                      ? `linear-gradient(135deg, ${THEME.rustBright} 0%, ${THEME.rustDeep} 100%)`
                      : 'rgba(26, 22, 20, 0.78)',
                    color: active ? '#FFFFFF' : THEME.textMuted,
                    fontSize: compactLandscape
                      ? 12.5
                      : 'clamp(13px, 1.05vw, 15.5px)',
                    fontWeight: 800,
                    letterSpacing: 1.3,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: active
                      ? '0 5px 16px rgba(200, 75, 32, 0.45)'
                      : 'none',
                  }}
                >
                  {tab.label}
                  {active && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 3,
                        background: '#FDE68A',
                      }}
                    />
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Top-Right Driver Profile & Server Status Pill */}
        <button
          type="button"
          className="wr-btn"
          title="Edit Driver Profile & Options"
          onClick={() => handleSelectTab('options')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: compactLandscape ? '6px 12px 6px 8px' : '8px 16px 8px 10px',
            borderRadius: 6,
            background: 'rgba(24, 20, 17, 0.88)',
            border: `1.5px solid ${THEME.borderStrong}`,
            color: THEME.text,
            cursor: 'pointer',
            textAlign: 'left',
            flexShrink: 0,
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          {/* Driver Helmet Icon */}
          <div
            style={{
              width: compactLandscape ? 30 : 38,
              height: compactLandscape ? 30 : 38,
              borderRadius: 5,
              background: 'linear-gradient(145deg, #35271F 0%, #1C1613 100%)',
              border: `1.5px solid ${THEME.rust}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg
              width={compactLandscape ? '17' : '21'}
              height={compactLandscape ? '17' : '21'}
              viewBox="0 0 24 24"
              fill="none"
              stroke={THEME.sand}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3a9 9 0 0 0-9 9v4a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4a9 9 0 0 0-9-9Z" />
              <path d="M7 12h10l-1.5 3.5h-7Z" fill={THEME.nitroBright} stroke="none" />
            </svg>
          </div>

          <div>
            <div
              style={{
                fontSize: compactLandscape ? 13 : 15,
                fontWeight: 900,
                letterSpacing: 0.4,
                color: THEME.text,
                lineHeight: 1.15,
              }}
            >
              {playerName}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: compactLandscape ? 11 : 12,
                fontWeight: 700,
                color: THEME.textMuted,
                marginTop: 2,
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: statusColor,
                  boxShadow: `0 0 7px ${statusColor}`,
                }}
              />
              <span>{statusText}</span>
              <span style={{ opacity: 0.45 }}>•</span>
              <span style={{ color: THEME.sand }}>
                {pbCount} {pbCount === 1 ? 'PB' : 'PBs'}
              </span>
            </div>
          </div>
        </button>
      </header>

      {/* Main Content Stage: ~74vw up to 1240px on PC, ~94vw on Mobile */}
      <main
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          maxWidth: isPortrait
            ? '100%'
            : compactLandscape
              ? 'min(94vw, 920px)'
              : 'min(75vw, 1240px)',
          padding: compactLandscape ? '8px 0' : '18px 0',
          minHeight: 0,
        }}
      >
        {children}
      </main>

      {/* Bottom Legend Bar */}
      <footer
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          paddingTop: compactLandscape ? 6 : 10,
          borderTop: '1px solid rgba(212, 168, 106, 0.16)',
          fontSize: compactLandscape ? 11.5 : 13,
          fontWeight: 700,
          color: THEME.textMuted,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          {!isMobile && (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <kbd
                  style={{
                    padding: '2px 8px',
                    borderRadius: 3,
                    background: THEME.surfaceElevated,
                    border: `1px solid ${THEME.borderStrong}`,
                    color: THEME.sand,
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  CLICK
                </kbd>
                <span>SELECT</span>
              </span>
              {activeTab !== 'home' && (
                <button
                  type="button"
                  onClick={() => handleSelectTab('home')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    color: THEME.textMuted,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  <kbd
                    style={{
                      padding: '2px 8px',
                      borderRadius: 3,
                      background: THEME.surfaceElevated,
                      border: `1px solid ${THEME.borderStrong}`,
                      color: THEME.sand,
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    ←
                  </kbd>
                  <span>HOME</span>
                </button>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'transparent',
              border: 'none',
              padding: 0,
              color: THEME.textMuted,
              fontWeight: 700,
              fontSize: compactLandscape ? 11.5 : 13,
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 3,
                background: THEME.surfaceElevated,
                border: `1px solid ${THEME.borderStrong}`,
                color: THEME.nitroBright,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              ?
            </span>
            <span>MECHANICS GUIDE</span>
          </button>
        </div>

        <button
          type="button"
          className="wr-btn"
          onClick={() => {
            sound.unlock()
            toggleMute()
          }}
          style={{
            padding: compactLandscape ? '5px 12px' : '7px 16px',
            borderRadius: 4,
            border: `1.5px solid ${THEME.borderStrong}`,
            background: 'rgba(26, 22, 20, 0.88)',
            color: muted ? THEME.dangerSoft : THEME.text,
            fontSize: compactLandscape ? 11.5 : 12.5,
            fontWeight: 800,
            letterSpacing: 0.9,
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Audio: {muted ? 'Muted' : 'On'}
        </button>
      </footer>
    </div>
  )
}
