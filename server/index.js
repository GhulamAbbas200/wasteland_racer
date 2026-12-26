import http from 'node:http'
import cors from 'cors'
import express from 'express'
import { Server } from 'socket.io'
import { registerRoomHandlers } from './rooms.js'

const PORT = Number(process.env.PORT) || 3001
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*'

const app = express()
app.use(cors({ origin: CLIENT_ORIGIN }))
app.use(express.json())

const httpServer = http.createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
  transports: ['websocket', 'polling'],
})

const { rooms } = registerRoomHandlers(io)

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'wasteland-racer-server',
    uptime: Math.round(process.uptime()),
    connections: io.engine.clientsCount,
    activeRooms: rooms.size,
  })
})

app.get('/', (_req, res) => {
  res.json({
    service: 'wasteland-racer-server',
    status: 'running',
    health: '/health',
  })
})

httpServer.listen(PORT, () => {
  console.log(`[server] Wasteland Racer listening on http://localhost:${PORT}`)
})
