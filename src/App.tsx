import { Countdown } from './sections/Countdown'
import { EventCards } from './sections/EventCards'
import './styles/schedule.css'
import { useState } from 'react'
import { Envelope } from './sections/Envelope'
import { Hero } from './sections/Hero'
import { InvitationMessage } from './sections/InvitationMessage'
import './styles/wonderland.css'

export default function App() {
  const [entered, setEntered] = useState(false)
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
        </article>
      ) : <Envelope onEnter={() => setEntered(true)} />}
    </main>
  )
}
