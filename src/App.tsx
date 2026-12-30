import { CandyScrollProgress } from './components/ui/CandyScrollProgress'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { useEssentialAssets } from './hooks/useEssentialAssets'
import { CandyEffects } from './components/decorations/CandyEffects'
import { useGuestName } from './hooks/useGuestName'
import { useDecorationMotion } from './hooks/useDecorationMotion'
import './styles/motion.css'
import { observeStory } from './components/decorations/observeStory'
import { CandyTrail } from './components/decorations/CandyTrail'
import { Narration, type NarrationHandle } from './components/ui/Narration'
import { Music, type MusicHandle } from './components/ui/Music'
import { event } from './config/event'
import './styles/media.css'
import { Countdown } from './sections/Countdown'
import { EventCards } from './sections/EventCards'
import './styles/schedule.css'
import { lazy, Suspense, useRef, useState } from 'react'
import { Envelope } from './sections/Envelope'
import { Hero } from './sections/Hero'
import { InvitationMessage } from './sections/InvitationMessage'
import './styles/wonderland.css'
import './styles/journey.css'

const GuestExtras = lazy(() => import('./sections/GuestExtras').catch(() => ({
  default: function LoadFailure() {
    return (
      <p role="alert">
        More invitation details could not load. <a href="/">Reload invitation</a>
      </p>
    )
  },
})))

function enterStory(node: HTMLElement | null) {
  if (!node) return
  node.focus({ preventScroll: true })
  window.scrollTo(0, 0)
  return observeStory(node)
}

export default function App() {
  const guest = useGuestName()
  const motionRoot = useDecorationMotion()
  const [entered, setEntered] = useState(false)
  const narration = useRef<NarrationHandle>(null)
  const music = useRef<MusicHandle>(null)
  const loading = useEssentialAssets(narration)
  return (
    <CandyEffects>
      <main ref={motionRoot} className="storybook grid place-items-center text-center">
        {entered && <CandyScrollProgress />}
        {!loading.ready ? (
          <LoadingScreen completed={loading.completed} total={loading.total} />
        ) : entered ? (
          <article className="wonderland" tabIndex={-1} ref={enterStory}>
            <Hero guest={guest} />
            <InvitationMessage />
            <CandyTrail />
            <Countdown />
            <EventCards />
            <Suspense fallback={<p role="status">Loading invitation details…</p>}>
              <GuestExtras guest={guest} />
            </Suspense>
          </article>
        ) : <Envelope guest={guest} onOpenGesture={() => {
          music.current?.start()
          narration.current?.start()
        }} onEnter={() => setEntered(true)} />}
        <Narration ref={narration} entered={entered} music={music} />
        {event.features.music && event.musicPath && <Music ref={music} />}
      </main>
    </CandyEffects>
  )
}
