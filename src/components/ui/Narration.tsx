import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from 'react'
import { RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { event, type NarrationKey } from '../../config/event'
import type { MusicHandle } from './Music'

export interface NarrationHandle {
  start: () => void
  preloadOpening: () => HTMLAudioElement
}

function observeSections(select: (key: NarrationKey) => void) {
  const article = document.querySelector('article')
  if (!article || !window.IntersectionObserver) return
  let observer: IntersectionObserver
  function watch() {
    article?.querySelectorAll('[data-narration]').forEach(section => observer.observe(section))
  }
  function resize() {
    observer?.disconnect()
    const inset = Math.floor(innerHeight * .35)
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const key = entry.target.getAttribute('data-narration')
        if (entry.isIntersecting && key && Object.hasOwn(event.narration.paths, key)) {
          select(key as NarrationKey)
        }
      }
    }, { rootMargin: '-' + inset + 'px 0px' })
    watch()
  }
  resize()
  // Gallery, RSVP and closing mount together after the lazy import.
  const additions = new MutationObserver(watch)
  additions.observe(article, { childList: true })
  window.addEventListener('resize', resize)
  return () => {
    window.removeEventListener('resize', resize)
    additions.disconnect()
    observer.disconnect()
  }
}

type Props = { ref: Ref<NarrationHandle>; entered: boolean; music: RefObject<MusicHandle | null> }

export function Narration({ ref, entered, music }: Props) {
  const voice = useRef<HTMLAudioElement | null>(null)
  const active = useRef(false)
  const timeout = useRef(0)
  const current = useRef<NarrationKey>('opening')
  const played = useRef(new Set<NarrationKey>())
  const muted = useRef(false)
  const [silent, setSilent] = useState(false)
  const [started, setStarted] = useState(false)
  const [message, setMessage] = useState('')

  const play = useCallback(function play(key: NarrationKey, manual = false) {
    if (muted.current || (!manual && played.current.has(key))) return
    const track = voice.current ??= new Audio()
    window.clearTimeout(timeout.current)
    track.pause()
    active.current = true
    music.current?.duck(false)
    played.current.add(key)
    setMessage('')
    // Reuse the opening request. Reassigning src would cancel the buffered clip.
    if (manual || track.error || track.getAttribute('src') !== event.narration.paths[key]) {
      track.src = event.narration.paths[key]
    }
    track.volume = event.narration.volume

    function finish(error = '') {
      if (!active.current || track.onended !== ended) return
      active.current = false
      window.clearTimeout(timeout.current)
      track.pause()
      music.current?.duck(false)
      setMessage(error)
      if (current.current !== key) play(current.current)
    }
    function ended() { finish() }
    function waitForAudio() {
      window.clearTimeout(timeout.current)
      timeout.current = window.setTimeout(() => finish('Tap replay to hear narration'), 15000)
    }
    waitForAudio()
    track.onwaiting = waitForAudio
    track.onplaying = () => {
      window.clearTimeout(timeout.current)
      if (active.current && !track.paused) music.current?.duck(true)
    }
    track.onended = ended
    track.onerror = () => finish('Narration unavailable')
    track.onpause = () => {
      if (track.paused) music.current?.duck(false)
    }
    void track.play().catch(error => {
      if (error.name !== 'AbortError') finish(track.error ? 'Narration unavailable' : 'Tap replay to hear narration')
    })
  }, [music])

  useImperativeHandle(ref, () => ({
    preloadOpening() {
      const track = voice.current ??= new Audio()
      track.preload = 'auto'
      if (!track.src) track.src = event.narration.paths.opening
      return track
    },
    start() {
      setStarted(true)
      play('opening')
    },
  }))

  useEffect(() => {
    if (!entered) return
    return observeSections(key => {
      current.current = key
      if (!active.current) play(key)
    })
  }, [entered, play])

  useEffect(() => () => {
    window.clearTimeout(timeout.current)
    const track = voice.current
    if (track) {
      track.onended = track.onerror = track.onplaying = track.onpause = track.onwaiting = null
      track.pause()
    }
  }, [])

  function toggle() {
    muted.current = !muted.current
    setSilent(muted.current)
    setMessage('')
    if (muted.current) {
      active.current = false
      window.clearTimeout(timeout.current)
      voice.current?.pause()
      music.current?.duck(false)
    } else play(current.current, true)
  }

  if (!started) return null
  return (
    <div className="voice-controls">
      <span role="status">{message}</span>
      <button aria-label="Replay current narration" title="Replay current narration" disabled={silent}
        onClick={() => play(current.current, true)}><RotateCcw size={20} /></button>
      <button aria-label={silent ? 'Unmute narration' : 'Mute narration'}
        title={silent ? 'Unmute narration' : 'Mute narration'} onClick={toggle}>
        {silent ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
    </div>
  )
}
