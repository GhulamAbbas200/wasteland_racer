import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { sound } from './audio/sound'
import Car from './game/Car'
import FollowCamera from './game/Camera'
import Ghost from './game/Ghost'
import { loadGhostsForTrack } from './game/ghostMath'
import Obstacles from './game/Obstacles'
import RemoteCar from './game/RemoteCar'
import Road from './game/Road'
import Terrain from './game/Terrain'
import { generateTrack, generateTrackItems } from './game/trackMath'
import { initSocketListeners, remoteCarState } from './net/socket'
import { getBestKey, useGameStore } from './state/store'
import Help from './ui/Help'
import HUD from './ui/HUD'
import Lobby from './ui/Lobby'
import Menu from './ui/Menu'
import Pause from './ui/Pause'
import Results from './ui/Results'

function FollowLight({ carRef }) {
  const lightRef = useRef(null)
  const targetObj = useMemo(() => new THREE.Object3D(), [])

  useEffect(() => {
    if (lightRef.current) {
      lightRef.current.target = targetObj
    }
  }, [targetObj])

  useFrame(() => {
    const car = carRef.current
    targetObj.position.set(car.x, 0, car.z)
    targetObj.updateMatrixWorld()
    if (lightRef.current) {
      lightRef.current.position.set(car.x + 35, 55, car.z + 25)
    }
  })

  return (
    <>
      <primitive object={targetObj} />
      <directionalLight
        ref={lightRef}
        position={[35, 55, 25]}
        intensity={1.45}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={200}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
      />
    </>
  )
}

function isTypingInInput(target) {
  if (!target) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
}

function formatOrdinal(n) {
  if (n === 1) return '1st'
  if (n === 2) return '2nd'
  if (n === 3) return '3rd'
  return `${n}th`
}

export default function App() {
  const gameState = useGameStore((s) => s.gameState)
  const mode = useGameStore((s) => s.mode)
  const soloMode = useGameStore((s) => s.soloMode)
  const seed = useGameStore((s) => s.seed)
  const laps = useGameStore((s) => s.laps)
  const muted = useGameStore((s) => s.muted)
  const showHelp = useGameStore((s) => s.showHelp)
  const countdownValue = useGameStore((s) => s.countdownValue)
  const runId = useGameStore((s) => s.runId)
  const pbGhosts = useGameStore((s) => s.pbGhosts)
  const activeGhosts = useGameStore((s) => s.activeGhosts)
  const opponentLeftNotice = useGameStore((s) => s.opponentLeftNotice)
  const setActiveGhosts = useGameStore((s) => s.setActiveGhosts)

  const track = useMemo(() => generateTrack(seed, laps), [seed, laps])
  const items = useMemo(() => generateTrackItems(track), [track])
  const bestKey = getBestKey(seed, laps)
  const pbGhostForSeed = pbGhosts[bestKey] ?? (laps === 2 ? pbGhosts[seed] : undefined)

  const carRef = useRef({
    x: 0,
    z: 0,
    heading: 0,
    speed: 0,
    segIndex: 0,
    lap: 1,
    checkpoint: 0,
    lapProgress: 0,
    progress: 0,
    lateralOffset: 0,
    nitro: 0,
    boosting: false,
    hitTimer: 0,
    obsCooldown: 0,
    elapsed: 0,
    finished: false,
  })
  const collectedRef = useRef([])
  const ghostProgressRef = useRef([])
  const ghostPositionsRef = useRef([])

  const speedEl = useRef(null)
  const lapEl = useRef(null)
  const rankEl = useRef(null)
  const progressEl = useRef(null)
  const progressBarEl = useRef(null)
  const surfaceEl = useRef(null)
  const timeEl = useRef(null)
  const nitroBarEl = useRef(null)
  const nitroLabelEl = useRef(null)
  const driftBadgeEl = useRef(null)
  const offTrackEl = useRef(null)

  // Keep Web Audio mute state synced with store
  useEffect(() => {
    sound.setMuted(muted)
  }, [muted])

  // Connect Socket.IO client & track live server status
  useEffect(() => {
    initSocketListeners()
  }, [])

  // Load offline ghosts (Rustjaw & The Widow in 'ghosts' mode, or saved PB ghost in 'timetrial')
  useEffect(() => {
    let cancelled = false
    loadGhostsForTrack(track, soloMode, pbGhostForSeed).then((ghosts) => {
      if (cancelled) return
      ghostProgressRef.current = ghosts.map(() => 0)
      ghostPositionsRef.current = ghosts.map((g) => ({
        x: g.frames[0]?.x ?? track.start.x,
        z: g.frames[0]?.z ?? track.start.z,
      }))
      setActiveGhosts(ghosts)
    })
    return () => {
      cancelled = true
    }
  }, [pbGhostForSeed, setActiveGhosts, soloMode, track])

  // Drive the 3 -> 2 -> 1 -> GO! race start countdown
  useEffect(() => {
    if (gameState !== 'countdown') return undefined

    const { setCountdownValue, beginPlaying } = useGameStore.getState()
    setCountdownValue(3)
    sound.playCountdownBeep(false)

    const t1 = window.setTimeout(() => {
      setCountdownValue(2)
      sound.playCountdownBeep(false)
    }, 850)

    const t2 = window.setTimeout(() => {
      setCountdownValue(1)
      sound.playCountdownBeep(false)
    }, 1700)

    const t3 = window.setTimeout(() => {
      setCountdownValue('GO!')
      sound.playCountdownBeep(true)
      beginPlaying()
    }, 2550)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [gameState, runId])

  // Clear the "GO!" banner cleanly shortly after driving starts
  useEffect(() => {
    if (countdownValue !== 'GO!') return undefined
    const t = window.setTimeout(() => {
      useGameStore.getState().setCountdownValue(null)
    }, 700)
    return () => window.clearTimeout(t)
  }, [countdownValue])

  // Hide off-track banner whenever leaving active driving state
  useEffect(() => {
    if (gameState !== 'playing' && offTrackEl.current) {
      offTrackEl.current.style.opacity = '0'
      offTrackEl.current.style.visibility = 'hidden'
    }
  }, [gameState])

  // Global keyboard shortcuts (Esc/P Pause, M Mute, R Restart)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isTypingInInput(e.target)) return
      const state = useGameStore.getState()

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (state.showHelp) {
          state.setShowHelp(false)
        } else if (state.gameState === 'playing') {
          state.pauseRace()
        } else if (state.gameState === 'paused') {
          state.resumeRace()
        }
        return
      }

      if (e.code === 'KeyM') {
        sound.unlock()
        state.toggleMute()
        return
      }

      if (
        e.code === 'KeyR' &&
        state.mode === 'solo' &&
        (state.gameState === 'playing' ||
          state.gameState === 'paused' ||
          state.gameState === 'results')
      ) {
        sound.unlock()
        state.restartRace()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const handleHudTick = useCallback(
    (
      speed,
      progress,
      isOffRoad,
      elapsed,
      totalLen,
      nitro,
      boosting,
      lap = 1,
      totalLaps = 2,
      drifting = false,
    ) => {
      if (speedEl.current) {
        speedEl.current.textContent = `${Math.round(Math.abs(speed) * 3.6)} km/h`
      }
      if (lapEl.current) {
        lapEl.current.textContent = `${lap} / ${totalLaps}`
      }
      if (rankEl.current) {
        if (useGameStore.getState().mode === 'multiplayer') {
          const oppAhead =
            remoteCarState.active && remoteCarState.progress > progress
          rankEl.current.textContent = oppAhead ? '2nd / 2' : '1st / 2'
        } else {
          const gProgs = ghostProgressRef.current
          const totalRacers = gProgs.length + 1
          if (totalRacers > 1) {
            let ahead = 0
            for (let i = 0; i < gProgs.length; i++) {
              if (gProgs[i] > progress) ahead += 1
            }
            rankEl.current.textContent = `${formatOrdinal(ahead + 1)} / ${totalRacers}`
          } else {
            rankEl.current.textContent = 'SOLO PB'
          }
        }
      }
      const pct = Math.min(100, Math.round((progress / totalLen) * 100))
      if (progressEl.current) {
        progressEl.current.textContent = `${pct}% (${Math.round(progress)} / ${totalLen} m)`
      }
      if (progressBarEl.current) {
        progressBarEl.current.style.width = `${pct}%`
      }
      if (surfaceEl.current) {
        if (isOffRoad) {
          surfaceEl.current.textContent = 'OFF-ROAD'
          surfaceEl.current.style.color = '#B45309'
        } else {
          surfaceEl.current.textContent = 'ROAD'
          surfaceEl.current.style.color = '#15803D'
        }
      }
      if (offTrackEl.current) {
        const showOffTrack =
          isOffRoad && useGameStore.getState().gameState === 'playing'
        offTrackEl.current.style.opacity = showOffTrack ? '1' : '0'
        offTrackEl.current.style.visibility = showOffTrack ? 'visible' : 'hidden'
      }
      if (timeEl.current) {
        timeEl.current.textContent = `${elapsed.toFixed(2)} s`
      }
      const isMobileNitro = nitroLabelEl.current?.dataset.mobile === 'true'
      if (nitroBarEl.current) {
        nitroBarEl.current.style.width = `${Math.round(nitro)}%`
        if (isMobileNitro) {
          nitroBarEl.current.style.background = boosting
            ? 'linear-gradient(90deg, #0284C7 0%, #38BDF8 100%)'
            : nitro >= 25
              ? 'linear-gradient(90deg, #0369A1 0%, #0EA5E9 100%)'
              : 'rgba(148, 163, 184, 0.42)'
        } else {
          nitroBarEl.current.style.background = boosting
            ? '#0284C7'
            : nitro >= 25
              ? '#0EA5E9'
              : '#78716C'
        }
      }
      if (nitroLabelEl.current) {
        const pctNitro = Math.round(nitro)
        if (isMobileNitro) {
          if (boosting) {
            nitroLabelEl.current.textContent = `NITRO ACTIVE · ${pctNitro}%`
            nitroLabelEl.current.style.color = '#FFFFFF'
          } else if (drifting) {
            nitroLabelEl.current.textContent = `DRIFT +NITRO · ${pctNitro}%`
            nitroLabelEl.current.style.color = '#FDE68A'
          } else if (nitro >= 25) {
            nitroLabelEl.current.textContent = `NITRO READY · ${pctNitro}%`
            nitroLabelEl.current.style.color = '#E0F2FE'
          } else {
            nitroLabelEl.current.textContent = `NITRO · ${pctNitro}%`
            nitroLabelEl.current.style.color = 'rgba(241, 245, 249, 0.85)'
          }
        } else if (boosting) {
          nitroLabelEl.current.textContent = `NITRO ACTIVE! (${pctNitro}%)`
          nitroLabelEl.current.style.color = '#0369A1'
        } else if (drifting) {
          nitroLabelEl.current.textContent = `DRIFTING +NITRO (${pctNitro}%)`
          nitroLabelEl.current.style.color = '#B45309'
        } else if (nitro >= 25) {
          nitroLabelEl.current.textContent = `READY — SHIFT (${pctNitro}%)`
          nitroLabelEl.current.style.color = '#0284C7'
        } else {
          nitroLabelEl.current.textContent = `COLLECT NITRO (${pctNitro}%)`
          nitroLabelEl.current.style.color = '#4A433C'
        }
      }
      if (driftBadgeEl.current) {
        driftBadgeEl.current.style.opacity = drifting ? '1' : '0'
      }
    },
    [],
  )

  const showHud =
    gameState === 'countdown' ||
    gameState === 'playing' ||
    gameState === 'paused'

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <Canvas shadows camera={{ fov: 60, near: 0.5, far: 700 }} dpr={[1, 2]}>
        <color attach="background" args={['#9DB7B5']} />
        <fog attach="fog" args={['#9DB7B5', 100, 420]} />

        <hemisphereLight args={['#CFE0DE', '#8B5A2B', 0.65]} />
        <ambientLight intensity={0.35} />
        <FollowLight carRef={carRef} />

        <Terrain track={track} />
        <Road track={track} />
        <Obstacles
          key={track.seed}
          items={items}
          collectedRef={collectedRef}
        />
        <Car
          carRef={carRef}
          track={track}
          items={items}
          collectedRef={collectedRef}
          onHudTick={handleHudTick}
        />
        {mode === 'solo' &&
          gameState !== 'menu' &&
          activeGhosts.map((ghost, idx) => (
            <Ghost
              key={`${track.seed}-${ghost.id}-${ghost.finishTime}`}
              ghost={ghost}
              carRef={carRef}
              index={idx}
              ghostProgressRef={ghostProgressRef}
              ghostPositionsRef={ghostPositionsRef}
            />
          ))}
        {mode === 'multiplayer' &&
          gameState !== 'menu' &&
          gameState !== 'lobby' && <RemoteCar track={track} />}
        <FollowCamera carRef={carRef} />
      </Canvas>

      {showHud && (
        <HUD
          track={track}
          carRef={carRef}
          ghostPositionsRef={ghostPositionsRef}
          trackLength={track.length}
          totalLaps={track.totalLaps}
          speedEl={speedEl}
          lapEl={lapEl}
          rankEl={rankEl}
          progressEl={progressEl}
          progressBarEl={progressBarEl}
          surfaceEl={surfaceEl}
          timeEl={timeEl}
          nitroBarEl={nitroBarEl}
          nitroLabelEl={nitroLabelEl}
          driftBadgeEl={driftBadgeEl}
          offTrackEl={offTrackEl}
        />
      )}

      {gameState === 'menu' && <Menu />}
      {gameState === 'lobby' && <Lobby />}
      {gameState === 'paused' && <Pause />}
      {gameState === 'results' && <Results />}
      {showHelp && <Help />}

      {/* Mid-race opponent disconnect notice */}
      {opponentLeftNotice && showHud && (
        <div
          style={{
            position: 'absolute',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '8px 16px',
            borderRadius: 8,
            background: 'rgba(43, 39, 36, 0.92)',
            border: '1px solid #f59e0b',
            color: '#fde68a',
            fontSize: 13,
            fontWeight: 700,
            zIndex: 16,
          }}
        >
          {opponentLeftNotice} Finish the run or press Esc to leave.
        </div>
      )}
    </div>
  )
}
