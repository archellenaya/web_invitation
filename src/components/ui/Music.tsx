import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Music2, Pause, VolumeX } from 'lucide-react'
import { event } from '../../config/event'

export interface MusicHandle {
  start: () => void
}

export function Music({ ref }: { ref: Ref<MusicHandle> }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [status, setStatus] = useState<'idle' | 'paused' | 'playing' | 'unavailable'>('idle')

  async function start() {
    const track = audio.current
    if (!track) return
    try {
      track.volume = event.music.volume
      await track.play()
    } catch {
      // A blocked play request can be retried from the floating button.
      if (track.paused) setStatus(track.error ? 'unavailable' : 'paused')
    }
  }

  useImperativeHandle(ref, () => ({ start }))
  const playing = status === 'playing'
  const unavailable = status === 'unavailable'
  const label = unavailable ? 'Music unavailable' : playing ? 'Pause music' : 'Play music'
  return (
    <>
      <audio ref={audio} preload="none" loop={event.music.loop} src={event.musicPath ?? undefined}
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
