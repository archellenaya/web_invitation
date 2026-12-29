import { Closing } from './sections/Closing'
import { RSVP } from './sections/RSVP'
import { Gallery } from './sections/Gallery'
import { Music, type MusicHandle } from './components/ui/Music'
import { event } from './config/event'
import './styles/media.css'
import { Countdown } from './sections/Countdown'
import { EventCards } from './sections/EventCards'
import './styles/schedule.css'
import { useRef, useState } from 'react'
import { Envelope } from './sections/Envelope'
import { Hero } from './sections/Hero'
import { InvitationMessage } from './sections/InvitationMessage'
import './styles/wonderland.css'

export default function App() {
  const [entered, setEntered] = useState(false)
  const music = useRef<MusicHandle>(null)
  return (
    <main className="storybook grid place-items-center text-center">
      {entered ? (
        <article className="wonderland" tabIndex={-1} ref={node => {
          if (node) {
            node.focus({ preventScroll: true })
            window.scrollTo(0, 0)
          }
        }}>
          <Hero />
          <InvitationMessage />
          <Countdown />
          <EventCards />
          {event.features.gallery && <Gallery paths={event.galleryPaths} />}
          {event.features.rsvp && <RSVP />}
          <Closing />
        </article>
      ) : <Envelope onOpenGesture={() => music.current?.start()} onEnter={() => setEntered(true)} />}
      {event.features.music && event.musicPath && <Music ref={music} />}
    </main>
  )
}
