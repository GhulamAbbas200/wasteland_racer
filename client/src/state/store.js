import { create } from 'zustand'

const BEST_TIMES_KEY = 'wasteland-racer-best-times-v1'
const PB_GHOSTS_KEY = 'wasteland-racer-pb-ghosts-v1'
const PREFS_KEY = 'wasteland-racer-prefs-v1'
const MAX_SAVED_PB_GHOSTS = 4

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function getInitialInviteCode() {
  if (typeof window === 'undefined') return ''
  const raw = new URLSearchParams(window.location.search).get('room')
  return raw ? raw.trim().toUpperCase().slice(0, 6) : ''
}

const initialPrefs = loadJson(PREFS_KEY, {})
const initialInvite = getInitialInviteCode()

export function getBestKey(seed, laps) {
  return `${seed}::${laps}L`
}

export const useGameStore = create((set, get) => ({
  gameState: initialInvite ? 'lobby' : 'menu', // 'menu' | 'lobby' | 'countdown' | 'playing' | 'paused' | 'results'
  menuTab: 'home', // 'home' | 'singleplayer' | 'options'
  mode: initialInvite ? 'multiplayer' : 'solo', // 'solo' | 'multiplayer'
  soloMode: 'ghosts', // 'ghosts' | 'timetrial'
  seed: 'WASTELAND-1',
  laps: 2,
  playerName: initialPrefs.playerName || 'Drifter',
  muted: Boolean(initialPrefs.muted),
  tutorialSeen: Boolean(initialPrefs.tutorialSeen),
  showHelp: !initialInvite && !initialPrefs.tutorialSeen,
  countdownValue: null,
  runId: 0,
  lastFinishTime: null,
  isNewBest: false,
  bestTimes: loadJson(BEST_TIMES_KEY, {}),
  pbGhosts: loadJson(PB_GHOSTS_KEY, {}),
  activeGhosts: [],
  lastRecordedRun: null,

  // Multiplayer state
  serverStatus: 'connecting', // 'connecting' | 'online' | 'offline'
  mySocketId: null,
  inviteCode: initialInvite,
  roomCode: null,
  isHost: false,
  mySlot: 0,
  roomPlayers: [],
  roomError: '',
  opponentLeftNotice: '',
  multiplayerStandings: [],

  setServerStatus: (serverStatus) => set({ serverStatus }),

  setMySocketId: (mySocketId) => set({ mySocketId }),

  setSoloMode: (soloMode) => set({ soloMode }),

  setMenuTab: (menuTab) => set({ menuTab }),

  setActiveGhosts: (activeGhosts) => set({ activeGhosts }),

  setSeed: (rawSeed) => {
    const clean = String(rawSeed || '').trim().slice(0, 24) || 'WASTELAND-1'
    set({ seed: clean })
  },

  setLaps: (rawLaps) => {
    const n = Math.max(1, Math.min(5, Math.round(Number(rawLaps) || 2)))
    set({ laps: n })
  },

  setPlayerName: (rawName) => {
    const clean = String(rawName || '').trim().slice(0, 16) || 'Drifter'
    set({ playerName: clean })
    saveJson(PREFS_KEY, {
      playerName: clean,
      muted: get().muted,
      tutorialSeen: get().tutorialSeen,
    })
  },

  toggleMute: () => {
    const nextMuted = !get().muted
    set({ muted: nextMuted })
    saveJson(PREFS_KEY, {
      playerName: get().playerName,
      muted: nextMuted,
      tutorialSeen: get().tutorialSeen,
    })
  },

  resetSettings: () => {
    try {
      localStorage.removeItem(BEST_TIMES_KEY)
      localStorage.removeItem(PB_GHOSTS_KEY)
      localStorage.removeItem(PREFS_KEY)
    } catch {
      // Ignore storage errors
    }
    set({
      playerName: 'Drifter',
      seed: 'WASTELAND-1',
      laps: 2,
      muted: false,
      tutorialSeen: false,
      soloMode: 'ghosts',
      bestTimes: {},
      pbGhosts: {},
    })
  },

  setShowHelp: (showHelp) => {
    if (!showHelp && !get().tutorialSeen) {
      set({ showHelp: false, tutorialSeen: true })
      saveJson(PREFS_KEY, {
        playerName: get().playerName,
        muted: get().muted,
        tutorialSeen: true,
      })
      return
    }
    set({ showHelp })
  },

  setCountdownValue: (countdownValue) => set({ countdownValue }),

  openLobby: () =>
    set({
      mode: 'multiplayer',
      gameState: 'lobby',
      roomError: '',
      opponentLeftNotice: '',
      multiplayerStandings: [],
      showHelp: false,
    }),

  setRoomError: (roomError) => set({ roomError }),

  clearOpponentLeft: () => set({ opponentLeftNotice: '' }),

  applyRoomUpdate: (room, liveSocketId) => {
    const myId = liveSocketId || get().mySocketId
    const me = room.players.find((p) => p.id === myId)
    set({
      mode: 'multiplayer',
      mySocketId: myId,
      roomCode: room.code,
      seed: room.seed,
      laps: room.laps || 2,
      isHost: Boolean(myId && room.hostId === myId),
      mySlot: me ? me.slot : 0,
      roomPlayers: room.players,
      roomError: '',
    })
  },

  startMultiplayerRace: ({ code, seed, laps, players }, liveSocketId) => {
    const myId = liveSocketId || get().mySocketId
    const me = players.find((p) => p.id === myId)
    set((state) => ({
      mode: 'multiplayer',
      mySocketId: myId,
      gameState: 'countdown',
      roomCode: code,
      seed,
      laps: laps || state.laps || 2,
      roomPlayers: players,
      mySlot: me ? me.slot : 0,
      countdownValue: 3,
      showHelp: false,
      lastFinishTime: null,
      isNewBest: false,
      lastRecordedRun: null,
      multiplayerStandings: [],
      opponentLeftNotice: '',
      roomError: '',
      runId: state.runId + 1,
    }))
  },

  setMultiplayerStandings: (multiplayerStandings) =>
    set({ multiplayerStandings }),

  setOpponentLeft: (name) =>
    set({
      opponentLeftNotice: `${name || 'Opponent'} left the race.`,
    }),

  returnToLobby: () =>
    set((state) => ({
      mode: 'multiplayer',
      gameState: 'lobby',
      countdownValue: null,
      showHelp: false,
      lastFinishTime: null,
      multiplayerStandings: [],
      runId: state.runId + 1,
    })),

  startSoloRace: () =>
    set((state) => ({
      mode: 'solo',
      gameState: 'countdown',
      countdownValue: 3,
      showHelp: false,
      lastFinishTime: null,
      isNewBest: false,
      lastRecordedRun: null,
      roomCode: null,
      roomPlayers: [],
      opponentLeftNotice: '',
      runId: state.runId + 1,
    })),

  beginPlaying: () => set({ gameState: 'playing' }),

  pauseRace: () => {
    if (get().gameState === 'playing') {
      set({ gameState: 'paused' })
    }
  },

  resumeRace: () => {
    if (get().gameState === 'paused') {
      set({ gameState: 'playing', showHelp: false })
    }
  },

  restartRace: () =>
    set((state) => ({
      gameState: 'countdown',
      countdownValue: 3,
      showHelp: false,
      lastFinishTime: null,
      isNewBest: false,
      lastRecordedRun: null,
      runId: state.runId + 1,
    })),

  finishRace: (elapsed, recordedFrames = []) => {
    const { seed, laps, playerName, bestTimes, pbGhosts, mode } = get()
    const key = getBestKey(seed, laps)
    const prevBest = bestTimes[key] ?? (laps === 2 ? bestTimes[seed] : undefined)
    const isNewBest = prevBest === undefined || elapsed < prevBest
    const nextBestTimes = isNewBest ? { ...bestTimes, [key]: elapsed } : bestTimes
    if (isNewBest) saveJson(BEST_TIMES_KEY, nextBestTimes)

    const recordedRun =
      mode === 'solo' && recordedFrames.length > 2
        ? {
            seed,
            totalLaps: laps,
            name: playerName,
            finishTime: Number(elapsed.toFixed(2)),
            frames: recordedFrames,
          }
        : null

    let nextPbGhosts = pbGhosts
    if (isNewBest && recordedRun) {
      const updated = { ...pbGhosts, [key]: recordedRun }
      const keys = Object.keys(updated)
      while (keys.length > MAX_SAVED_PB_GHOSTS) {
        const oldest = keys.shift()
        if (oldest && oldest !== key) delete updated[oldest]
      }
      nextPbGhosts = updated
      saveJson(PB_GHOSTS_KEY, nextPbGhosts)
    }

    set({
      gameState: 'results',
      lastFinishTime: elapsed,
      isNewBest,
      bestTimes: nextBestTimes,
      pbGhosts: nextPbGhosts,
      lastRecordedRun: recordedRun,
      countdownValue: null,
    })
  },

  returnToMenu: (targetTab = 'home') => {
    if (typeof window !== 'undefined' && window.location.search.includes('room=')) {
      const url = new URL(window.location.href)
      url.searchParams.delete('room')
      window.history.replaceState({}, '', url.toString())
    }
    const nextTab =
      typeof targetTab === 'string' &&
      (targetTab === 'home' ||
        targetTab === 'singleplayer' ||
        targetTab === 'options')
        ? targetTab
        : 'home'
    set((state) => ({
      mode: 'solo',
      gameState: 'menu',
      menuTab: nextTab,
      countdownValue: null,
      showHelp: false,
      lastFinishTime: null,
      isNewBest: false,
      lastRecordedRun: null,
      roomCode: null,
      isHost: false,
      mySlot: 0,
      roomPlayers: [],
      roomError: '',
      opponentLeftNotice: '',
      multiplayerStandings: [],
      inviteCode: '',
      runId: state.runId + 1,
    }))
  },
}))
