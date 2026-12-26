const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateRoomCode(rooms) {
  for (let attempt = 0; attempt < 50; attempt++) {
    let code = ''
    for (let i = 0; i < 4; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
    }
    if (!rooms.has(code)) return code
  }
  return `R${Date.now().toString(36).slice(-3).toUpperCase()}`
}

function cleanName(raw) {
  const s = String(raw || '').trim().slice(0, 16)
  return s || 'Drifter'
}

function cleanSeed(raw) {
  const s = String(raw || '').trim().slice(0, 24)
  return s || 'WASTELAND-1'
}

function cleanLaps(raw) {
  const n = Math.round(Number(raw))
  if (!Number.isFinite(n)) return 2
  return Math.max(1, Math.min(5, n))
}

function serializeRoom(room) {
  return {
    code: room.code,
    seed: room.seed,
    laps: room.laps,
    hostId: room.hostId,
    status: room.status,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      slot: p.slot,
    })),
  }
}

function buildStandings(room) {
  return room.players
    .map((p) => ({
      id: p.id,
      name: p.name,
      slot: p.slot,
      time: p.finishTime,
      finished: p.finishTime !== null,
    }))
    .sort((a, b) => {
      if (a.finished && !b.finished) return -1
      if (!a.finished && b.finished) return 1
      if (a.finished && b.finished) return a.time - b.time
      return a.slot - b.slot
    })
}

/**
 * Registers all 1v1 room lifecycle and real-time race Socket.IO handlers.
 */
export function registerRoomHandlers(io) {
  const rooms = new Map()
  const socketToRoom = new Map()

  const removePlayerFromRoom = (socket, reason = 'left') => {
    const code = socketToRoom.get(socket.id)
    if (!code) return
    socketToRoom.delete(socket.id)
    socket.leave(code)

    const room = rooms.get(code)
    if (!room) return

    const departing = room.players.find((p) => p.id === socket.id)
    room.players = room.players.filter((p) => p.id !== socket.id)

    if (room.players.length === 0) {
      rooms.delete(code)
      return
    }

    // Reassign host & slot 0 to the remaining player
    room.hostId = room.players[0].id
    room.players[0].slot = 0
    room.status = 'lobby'
    room.players[0].finishTime = null

    io.to(code).emit('opponent:left', {
      name: departing?.name || 'Opponent',
      reason,
    })
    io.to(code).emit('room:update', serializeRoom(room))
  }

  io.on('connection', (socket) => {
    console.log(
      `[socket] connected: ${socket.id} (total: ${io.engine.clientsCount})`,
    )

    socket.emit('server:hello', {
      id: socket.id,
      serverTime: Date.now(),
      connections: io.engine.clientsCount,
    })

    socket.on('room:create', (payload = {}, ack) => {
      removePlayerFromRoom(socket, 'switched')

      const code = generateRoomCode(rooms)
      const room = {
        code,
        seed: cleanSeed(payload.seed),
        laps: cleanLaps(payload.laps),
        hostId: socket.id,
        status: 'lobby',
        players: [
          {
            id: socket.id,
            name: cleanName(payload.name),
            slot: 0,
            finishTime: null,
          },
        ],
      }

      rooms.set(code, room)
      socketToRoom.set(socket.id, code)
      socket.join(code)

      const snapshot = serializeRoom(room)
      if (typeof ack === 'function') ack({ ok: true, room: snapshot })
      io.to(code).emit('room:update', snapshot)
    })

    socket.on('room:join', (payload = {}, ack) => {
      const code = String(payload.code || '')
        .trim()
        .toUpperCase()
      const room = rooms.get(code)

      if (!room) {
        const msg = `Room "${code || '?'}" not found.`
        socket.emit('room:error', { message: msg })
        if (typeof ack === 'function') ack({ ok: false, message: msg })
        return
      }

      if (room.players.length >= 2) {
        const msg = `Room ${code} is full (max 2 players).`
        socket.emit('room:error', { message: msg })
        if (typeof ack === 'function') ack({ ok: false, message: msg })
        return
      }

      if (room.status === 'racing') {
        const msg = `Room ${code} is already racing.`
        socket.emit('room:error', { message: msg })
        if (typeof ack === 'function') ack({ ok: false, message: msg })
        return
      }

      removePlayerFromRoom(socket, 'switched')

      room.players.push({
        id: socket.id,
        name: cleanName(payload.name),
        slot: 1,
        finishTime: null,
      })
      socketToRoom.set(socket.id, code)
      socket.join(code)

      const snapshot = serializeRoom(room)
      if (typeof ack === 'function') ack({ ok: true, room: snapshot })
      io.to(code).emit('room:update', snapshot)
    })

    socket.on('room:leave', () => {
      removePlayerFromRoom(socket, 'left')
    })

    socket.on('race:requestStart', (payload = {}) => {
      const code = socketToRoom.get(socket.id)
      const room = code ? rooms.get(code) : null
      if (!room) return
      if (room.hostId !== socket.id) {
        socket.emit('room:error', { message: 'Only the host can start the race.' })
        return
      }
      if (room.players.length < 2) {
        socket.emit('room:error', {
          message: 'Wait for a second player before starting.',
        })
        return
      }

      if (payload.seed) {
        room.seed = cleanSeed(payload.seed)
      }
      if (payload.laps !== undefined) {
        room.laps = cleanLaps(payload.laps)
      }
      room.status = 'racing'
      for (const p of room.players) {
        p.finishTime = null
      }

      io.to(code).emit('race:start', {
        code: room.code,
        seed: room.seed,
        laps: room.laps,
        players: serializeRoom(room).players,
      })
    })

    socket.on('car:state', (state) => {
      const code = socketToRoom.get(socket.id)
      if (!code || !state) return
      socket.to(code).emit('car:state', {
        id: socket.id,
        x: Number(state.x) || 0,
        z: Number(state.z) || 0,
        heading: Number(state.heading) || 0,
        driftAngle: Number(state.driftAngle) || 0,
        speed: Number(state.speed) || 0,
        boosting: Boolean(state.boosting),
        drifting: Boolean(state.drifting),
        progress: Number(state.progress) || 0,
        lap: Number(state.lap) || 1,
      })
    })

    socket.on('race:finish', (payload = {}) => {
      const code = socketToRoom.get(socket.id)
      const room = code ? rooms.get(code) : null
      if (!room) return

      const player = room.players.find((p) => p.id === socket.id)
      if (!player || player.finishTime !== null) return

      const time = Number(payload.time)
      if (!Number.isFinite(time) || time < 0) return

      player.finishTime = Number(time.toFixed(2))
      const standings = buildStandings(room)
      const allFinished = room.players.every((p) => p.finishTime !== null)
      if (allFinished) {
        room.status = 'lobby'
      }

      io.to(code).emit('race:standings', {
        standings,
        allFinished,
      })
    })

    socket.on('disconnect', (reason) => {
      console.log(`[socket] disconnected: ${socket.id} (${reason})`)
      removePlayerFromRoom(socket, 'disconnected')
    })
  })

  return { rooms }
}
