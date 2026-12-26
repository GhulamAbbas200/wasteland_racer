import { io } from 'socket.io-client'
import { useGameStore } from '../state/store'

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

export const socket = io(SERVER_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 10,
  reconnectionDelay: 1500,
})

/**
 * Mutable 20 Hz opponent state read inside RemoteCar's useFrame (zero React re-renders).
 */
export const remoteCarState = {
  active: false,
  x: 0,
  z: 0,
  heading: 0,
  driftAngle: 0,
  speed: 0,
  boosting: false,
  drifting: false,
  progress: 0,
  lap: 1,
  updatedAt: 0,
}

export function resetRemoteCar(x = 0, z = 0, heading = 0) {
  remoteCarState.active = false
  remoteCarState.x = x
  remoteCarState.z = z
  remoteCarState.heading = heading
  remoteCarState.driftAngle = 0
  remoteCarState.speed = 0
  remoteCarState.boosting = false
  remoteCarState.drifting = false
  remoteCarState.progress = 0
  remoteCarState.lap = 1
  remoteCarState.updatedAt = 0
}

let initialized = false

/**
 * Registers core Socket.IO lifecycle & 1v1 room listeners once.
 */
export function initSocketListeners() {
  const getStore = () => useGameStore.getState()

  // Always sync live connection + socket.id (handles Vite HMR store resets cleanly)
  if (socket.connected) {
    getStore().setServerStatus('online')
    getStore().setMySocketId(socket.id)
  }

  if (initialized) return
  initialized = true

  socket.on('connect', () => {
    getStore().setServerStatus('online')
    getStore().setMySocketId(socket.id)
  })

  socket.on('server:hello', (data) => {
    getStore().setServerStatus('online')
    if (data?.id) getStore().setMySocketId(data.id)
  })

  socket.on('disconnect', () => {
    getStore().setServerStatus('offline')
  })

  socket.on('connect_error', () => {
    getStore().setServerStatus('offline')
  })

  socket.on('room:update', (room) => {
    getStore().applyRoomUpdate(room, socket.id)
  })

  socket.on('room:error', (payload) => {
    getStore().setRoomError(payload?.message || 'Room error occurred.')
  })

  socket.on('race:start', (payload) => {
    resetRemoteCar(0, 0, 0)
    getStore().startMultiplayerRace(payload, socket.id)
  })

  socket.on('car:state', (state) => {
    remoteCarState.active = true
    remoteCarState.x = state.x
    remoteCarState.z = state.z
    remoteCarState.heading = state.heading
    remoteCarState.driftAngle = state.driftAngle || 0
    remoteCarState.speed = state.speed || 0
    remoteCarState.boosting = Boolean(state.boosting)
    remoteCarState.drifting = Boolean(state.drifting)
    remoteCarState.progress = state.progress || 0
    remoteCarState.lap = state.lap || 1
    remoteCarState.updatedAt = performance.now()
  })

  socket.on('race:standings', (payload) => {
    if (Array.isArray(payload?.standings)) {
      getStore().setMultiplayerStandings(payload.standings)
    }
  })

  socket.on('opponent:left', (payload) => {
    remoteCarState.active = false
    getStore().setOpponentLeft(payload?.name || 'Opponent')
  })
}

export function createRoom(name, seed, laps = 2) {
  return new Promise((resolve) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      resolve({
        ok: false,
        message:
          'Server did not respond to room creation. Restart the server terminal (cd server; npm start) and try again.',
      })
    }, 4000)

    socket.emit('room:create', { name, seed, laps }, (res) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      resolve(res || { ok: false, message: 'Failed to create room.' })
    })
  })
}

export function joinRoom(code, name) {
  return new Promise((resolve) => {
    let settled = false
    const timer = window.setTimeout(() => {
      if (settled) return
      settled = true
      resolve({
        ok: false,
        message:
          'Server did not respond to join request. Restart the server terminal (cd server; npm start) and try again.',
      })
    }, 4000)

    socket.emit('room:join', { code, name }, (res) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      resolve(res || { ok: false, message: 'Failed to join room.' })
    })
  })
}

export function leaveRoom() {
  resetRemoteCar()
  socket.emit('room:leave')
}

export function requestRaceStart(seed, laps) {
  socket.emit('race:requestStart', { seed, laps })
}

export function emitCarState(state) {
  socket.emit('car:state', state)
}

export function emitRaceFinish(time) {
  socket.emit('race:finish', { time })
}
