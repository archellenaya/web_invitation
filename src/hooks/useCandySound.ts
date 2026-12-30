import { useCallback, useEffect, useRef, useState } from 'react'
import { interaction } from '../config/interaction'

const preference = 'aria.candySoundsMuted'
const enabled = interaction.enableInteractiveCandies && interaction.enableCandySoundEffects

// Keep short effects on their own gain node, independent of speech and music.
export function useCandySound() {
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(preference) === 'true' }
    catch { return false }
  })
  const play = useRef<(() => void) | null>(null)
  const pop = useCallback(() => play.current?.(), [])

  useEffect(() => {
    if (!enabled || muted || !window.AudioContext) return
    let context: AudioContext
    try { context = new AudioContext() }
    catch { return }
    const gain = context.createGain()
    gain.gain.value = Math.min(1, Math.max(0, interaction.candySoundVolume))
    gain.connect(context.destination)
    const request = new AbortController()
    let current: AudioBufferSourceNode | undefined
    let last = -Infinity

    function stop() {
      current?.stop()
      current?.disconnect()
      current = undefined
    }
    function visibility() {
      if (document.hidden) stop()
    }
    document.addEventListener('visibilitychange', visibility)

    void fetch('/audio/candy-pop.mp3', { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Candy sound unavailable')
        return response.arrayBuffer()
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        if (request.signal.aborted) return
        play.current = () => {
          const now = performance.now()
          if (document.hidden || now - last < 180) return
          last = now
          if (context.state !== 'running') void context.resume().catch(stop)
          stop()
          current = context.createBufferSource()
          current.buffer = buffer
          current.connect(gain)
          // The supplied MP3 has about 150 ms of silence before the pop.
          current.start(0, .145)
        }
      })
      .catch(() => { /* Keep the candy usable without sound. */ })

    return () => {
      play.current = null
      request.abort()
      document.removeEventListener('visibilitychange', visibility)
      stop()
      gain.disconnect()
      void context.close().catch(() => {})
    }
  }, [muted])

  function toggle() {
    setMuted(!muted)
    try { localStorage.setItem(preference, String(!muted)) }
    catch { /* The in-memory preference still works. */ }
  }
  return { enabled, muted, toggle, pop }
}
