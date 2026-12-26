/**
 * Procedural Web Audio V8 engine synthesizer + race SFX.
 * Uses a virtual 5-speed gearbox, detuned V8 firing harmonics, soft-clip saturation,
 * throttle-reactive low-pass filtering, and pink-noise exhaust/boost whoosh.
 * Zero external audio files — works offline and responds instantaneously.
 */

function createSoftClipCurve(amount = 2.6) {
  const samples = 512
  const curve = new Float32Array(samples)
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1
    curve[i] = Math.tanh(x * amount)
  }
  return curve
}

function createNoiseBuffer(ctx) {
  const length = ctx.sampleRate * 2
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  // Pink-ish filtered noise (warmer than harsh white noise)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99765 * b0 + white * 0.099046
    b1 = 0.963 * b1 + white * 0.2965164
    b2 = 0.57 * b2 + white * 1.0526913
    data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11
  }
  return buffer
}

// 5-speed virtual gearbox breakpoints (in normalized speedRatio 0..1.4)
const GEAR_MAX_SPEEDS = [0.24, 0.48, 0.74, 1.02, 1.42]

function computeVirtualRpm(speedRatio) {
  if (speedRatio < 0.02) return 0.12 // gentle V8 idle
  let gear = 0
  while (gear < GEAR_MAX_SPEEDS.length - 1 && speedRatio > GEAR_MAX_SPEEDS[gear]) {
    gear += 1
  }
  const low = gear === 0 ? 0 : GEAR_MAX_SPEEDS[gear - 1] * 0.62
  const high = GEAR_MAX_SPEEDS[gear]
  const t = Math.max(0, Math.min(1, (speedRatio - low) / (high - low)))
  // Keep RPM in a muscular 0.25..1.0 band, shifting down on each gear change
  return 0.25 + t * 0.75
}

class SoundEngine {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.engineGain = null
    this.subOsc = null
    this.growlOscA = null
    this.growlOscB = null
    this.growlFilter = null
    this.exhaustNoiseGain = null
    this.exhaustNoiseFilter = null
    this.boostGain = null
    this.boostFilter = null
    this.turboOsc = null
    this.turboGain = null
    this.driftGain = null
    this.smoothedRpm = 0.12
    this.muted = false
  }

  ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (!AudioCtx) return null
      const ctx = new AudioCtx()
      this.ctx = ctx

      this.masterGain = ctx.createGain()
      this.masterGain.gain.value = this.muted ? 0 : 0.28
      this.masterGain.connect(ctx.destination)

      // Engine bus
      this.engineGain = ctx.createGain()
      this.engineGain.gain.value = 0
      this.engineGain.connect(this.masterGain)

      // 1. Deep V8 sub-fundamental (warm triangle)
      this.subOsc = ctx.createOscillator()
      this.subOsc.type = 'triangle'
      this.subOsc.frequency.value = 34
      const subGain = ctx.createGain()
      subGain.gain.value = 0.55
      this.subOsc.connect(subGain)
      subGain.connect(this.engineGain)

      // 2. Detuned V8 firing harmonics -> soft-clip waveshaper -> dynamic lowpass
      this.growlOscA = ctx.createOscillator()
      this.growlOscA.type = 'sawtooth'
      this.growlOscA.frequency.value = 68

      this.growlOscB = ctx.createOscillator()
      this.growlOscB.type = 'sawtooth'
      this.growlOscB.frequency.value = 51 // 1.5x sub harmonic for uneven V8 rumble

      const shaper = ctx.createWaveShaper()
      shaper.curve = createSoftClipCurve(2.4)
      shaper.oversample = '2x'

      this.growlFilter = ctx.createBiquadFilter()
      this.growlFilter.type = 'lowpass'
      this.growlFilter.frequency.value = 180
      this.growlFilter.Q.value = 2.0

      const growlGain = ctx.createGain()
      growlGain.gain.value = 0.28

      this.growlOscA.connect(shaper)
      this.growlOscB.connect(shaper)
      shaper.connect(this.growlFilter)
      this.growlFilter.connect(growlGain)
      growlGain.connect(this.engineGain)

      // 3. Pink noise for exhaust texture, wind rush, and Shift boost whoosh
      const noiseBuf = createNoiseBuffer(ctx)

      const exhaustNoise = ctx.createBufferSource()
      exhaustNoise.buffer = noiseBuf
      exhaustNoise.loop = true

      this.exhaustNoiseFilter = ctx.createBiquadFilter()
      this.exhaustNoiseFilter.type = 'bandpass'
      this.exhaustNoiseFilter.frequency.value = 220
      this.exhaustNoiseFilter.Q.value = 0.9

      this.exhaustNoiseGain = ctx.createGain()
      this.exhaustNoiseGain.gain.value = 0.08

      exhaustNoise.connect(this.exhaustNoiseFilter)
      this.exhaustNoiseFilter.connect(this.exhaustNoiseGain)
      this.exhaustNoiseGain.connect(this.engineGain)

      // 4. Nitro jet whoosh + subtle supercharger whine
      const boostNoise = ctx.createBufferSource()
      boostNoise.buffer = noiseBuf
      boostNoise.loop = true

      this.boostFilter = ctx.createBiquadFilter()
      this.boostFilter.type = 'bandpass'
      this.boostFilter.frequency.value = 750
      this.boostFilter.Q.value = 1.4

      this.boostGain = ctx.createGain()
      this.boostGain.gain.value = 0

      boostNoise.connect(this.boostFilter)
      this.boostFilter.connect(this.boostGain)
      this.boostGain.connect(this.engineGain)

      this.turboOsc = ctx.createOscillator()
      this.turboOsc.type = 'sine'
      this.turboOsc.frequency.value = 900
      this.turboGain = ctx.createGain()
      this.turboGain.gain.value = 0
      this.turboOsc.connect(this.turboGain)
      this.turboGain.connect(this.engineGain)

      // 5. Drift tire/gravel slide noise
      const driftNoise = ctx.createBufferSource()
      driftNoise.buffer = noiseBuf
      driftNoise.loop = true

      const driftFilter = ctx.createBiquadFilter()
      driftFilter.type = 'bandpass'
      driftFilter.frequency.value = 1150
      driftFilter.Q.value = 2.4

      this.driftGain = ctx.createGain()
      this.driftGain.gain.value = 0

      driftNoise.connect(driftFilter)
      driftFilter.connect(this.driftGain)
      this.driftGain.connect(this.engineGain)

      this.subOsc.start()
      this.growlOscA.start()
      this.growlOscB.start()
      exhaustNoise.start()
      boostNoise.start()
      driftNoise.start()
      this.turboOsc.start()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  unlock() {
    this.ensureContext()
  }

  setMuted(muted) {
    this.muted = Boolean(muted)
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : 0.28,
        this.ctx.currentTime,
        0.03,
      )
    }
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.25, delay = 0) {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const now = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  playCountdownBeep(isGo = false) {
    if (isGo) {
      this.playTone(880, 0.28, 'triangle', 0.34, 0)
    } else {
      this.playTone(440, 0.14, 'triangle', 0.26, 0)
    }
  }

  playNitroPickup() {
    this.playTone(587.33, 0.09, 'sine', 0.24, 0)
    this.playTone(880, 0.14, 'sine', 0.26, 0.07)
  }

  playLapChime() {
    this.playTone(523.25, 0.12, 'triangle', 0.25, 0)
    this.playTone(783.99, 0.2, 'triangle', 0.28, 0.1)
  }

  playFinishFanfare() {
    this.playTone(523.25, 0.14, 'triangle', 0.28, 0)
    this.playTone(659.25, 0.14, 'triangle', 0.28, 0.11)
    this.playTone(783.99, 0.32, 'triangle', 0.32, 0.22)
  }

  updateEngine(speedRatio, boosting, active, throttle = false, drifting = false) {
    if (!this.ctx || !this.engineGain) return
    const now = this.ctx.currentTime
    if (!active || this.muted) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06)
      return
    }

    const clampedSpeed = Math.max(0, Math.min(1.42, speedRatio))
    const targetRpm = computeVirtualRpm(clampedSpeed)
    // Smooth RPM transitions so gear shifts sound organic
    this.smoothedRpm += (targetRpm - this.smoothedRpm) * 0.22
    const rpm = this.smoothedRpm

    const load = boosting ? 1 : throttle ? 0.85 : 0.22
    const baseFreq = 28 + rpm * 66 + (boosting ? 12 : 0)

    this.subOsc.frequency.setTargetAtTime(baseFreq, now, 0.03)
    this.growlOscA.frequency.setTargetAtTime(baseFreq * 2.0, now, 0.03)
    this.growlOscB.frequency.setTargetAtTime(baseFreq * 1.505, now, 0.03)

    // Filter opens under throttle/boost and muffles into a deep burble when coasting
    const cutoff = 135 + rpm * 460 + load * 340 + (boosting ? 260 : 0)
    this.growlFilter.frequency.setTargetAtTime(cutoff, now, 0.05)

    // Exhaust texture & wind rush rise with speed
    this.exhaustNoiseFilter.frequency.setTargetAtTime(
      180 + clampedSpeed * 420,
      now,
      0.06,
    )
    this.exhaustNoiseGain.gain.setTargetAtTime(
      0.06 + clampedSpeed * 0.22 + load * 0.08,
      now,
      0.06,
    )

    // Nitro jet whoosh + subtle supercharger whine
    this.boostFilter.frequency.setTargetAtTime(
      boosting ? 850 + rpm * 520 : 500,
      now,
      0.07,
    )
    this.boostGain.gain.setTargetAtTime(boosting ? 0.42 : 0, now, 0.07)
    this.turboOsc.frequency.setTargetAtTime(680 + rpm * 780, now, 0.05)
    this.turboGain.gain.setTargetAtTime(boosting ? 0.035 : 0, now, 0.07)

    if (this.driftGain) {
      this.driftGain.gain.setTargetAtTime(drifting ? 0.26 : 0, now, 0.06)
    }

    // Overall engine level (quiet idle, muscular under load)
    const targetLevel = 0.22 + rpm * 0.28 + load * 0.22
    this.engineGain.gain.setTargetAtTime(targetLevel, now, 0.05)
  }
}

export const sound = new SoundEngine()
