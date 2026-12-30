import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Music2, Pause, VolumeX } from 'lucide-react'
import { event } from '../../config/event'

export interface MusicHandle {
  start: () => void
  duck: (active: boolean) => void
}

export function Music({ ref }: { ref: Ref<MusicHandle> }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [status, setStatus] = useState<'idle' | 'paused' | 'playing' | 'unavailable'>('idle')

  const gain = useRef<GainNode | null>(null)
  const fade = useRef(0)
  const ducked = useRef(false)

  useEffect(() => () => {
    cancelAnimationFrame(fade.current)
    const context = gain.current?.context
    if (context && context instanceof window.AudioContext) void context.close()
  }, [])

  function duck(active: boolean) {
    ducked.current = active
    const track = audio.current
    if (!track) return
    const factor = active ? event.narration.duckFactor : 1
    const node = gain.current
    if (node) {
      const now = node.context.currentTime
      node.gain.cancelScheduledValues(now)
      node.gain.setTargetAtTime(event.music.volume * factor, now, event.narration.fadeMs / 4000)
      return
    }
    cancelAnimationFrame(fade.current)
    const from = track.volume
    const startTime = performance.now()
    function step(time: number) {
      const progress = Math.max(0, Math.min(1, (time - startTime) / event.narration.fadeMs))
      if (track) track.volume = from + (event.music.volume * factor - from) * progress
      if (progress < 1) fade.current = requestAnimationFrame(step)
    }
    fade.current = requestAnimationFrame(step)
  }

  async function start() {
    const track = audio.current
    if (!track || !event.musicPath) return
    try {
      // WebKit can fetch a media URL even with preload="none".
      if (!track.hasAttribute('src')) track.src = event.musicPath
      // iOS may ignore media element volume. Route that track through a gain node.
      if (!gain.current && !ducked.current) track.volume = event.music.volume
      if (!gain.current && track.volume === 1 && event.music.volume !== 1 && window.AudioContext) {
        try {
          const context = new AudioContext()
          const node = context.createGain()
          node.gain.value = event.music.volume
          node.connect(context.destination)
          context.createMediaElementSource(track).connect(node)
          gain.current = node
        } catch {
          // The system volume remains available on browsers without Web Audio.
        }
      }
      const context = gain.current?.context
      if (context && context instanceof window.AudioContext) void context.resume().catch(() => {})
      await track.play()
    } catch {
      // A blocked play request can be retried from the floating button.
      if (track.paused) setStatus(track.error ? 'unavailable' : 'paused')
    }
  }

  useImperativeHandle(ref, () => ({ start, duck }))
  const playing = status === 'playing'
  const unavailable = status === 'unavailable'
  const label = unavailable ? 'Music unavailable' : playing ? 'Pause music' : 'Play music'
  return (
    <>
      <audio ref={audio} preload="none" loop={event.music.loop}
        onPlaying={() => setStatus('playing')}
        onPause={() => setStatus(audio.current?.error ? 'unavailable' : 'paused')}
        onError={() => setStatus('unavailable')} />
      {event.music.controls && status !== 'idle' && (
        <button className="music-control" aria-label={label} title={label} disabled={unavailable}
          onClick={() => playing ? audio.current?.pause() : start()}>
          {unavailable ? <VolumeX /> : playing ? <Pause /> : <Music2 />}
        </button>
      )}
    </>
  )
}
