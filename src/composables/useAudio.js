// src/composables/useAudio.js

let audioCtx = null

/**
 * Lazy-load AudioContext on first user interaction.
 */
function getAudioContext() {
  if (!window.AudioContext && !window.webkitAudioContext) return null
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

/**
 * Play a synthesized tone.
 */
function playTone(freq, type = 'sine', duration = 0.1, vol = 0.1) {
  const ctx = getAudioContext()
  if (!ctx) return

  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, ctx.currentTime)

  gain.gain.setValueAtTime(vol, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start()
  osc.stop(ctx.currentTime + duration)
}

export function useAudio() {
  function playClick() {
    playTone(400, 'sine', 0.1, 0.05)
  }

  function playHover() {
    playTone(600, 'sine', 0.05, 0.01)
  }

  function playSuccess() {
    playTone(523.25, 'sine', 0.1, 0.1) // C5
    setTimeout(() => playTone(659.25, 'sine', 0.2, 0.1), 100) // E5
    setTimeout(() => playTone(783.99, 'sine', 0.4, 0.1), 200) // G5
  }

  function playError() {
    playTone(200, 'triangle', 0.15, 0.1)
    setTimeout(() => playTone(150, 'triangle', 0.25, 0.1), 120)
  }

  function playCollect() {
    playTone(880, 'sine', 0.1, 0.05) // A5
    setTimeout(() => playTone(1108.73, 'sine', 0.3, 0.05), 100) // C#6
  }

  function playWinGame() {
    playTone(523.25, 'sine', 0.1, 0.1) // C5
    setTimeout(() => playTone(659.25, 'sine', 0.1, 0.1), 150) // E5
    setTimeout(() => playTone(783.99, 'sine', 0.1, 0.1), 300) // G5
    setTimeout(() => playTone(1046.50, 'sine', 0.6, 0.1), 450) // C6
  }

  return {
    playClick,
    playHover,
    playSuccess,
    playError,
    playCollect,
    playWinGame
  }
}
