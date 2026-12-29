import { useState } from 'react'
import { Envelope } from './sections/Envelope'
import { event } from './config/event'
import { portraits, decorations } from './config/assets'
import { Candy } from './components/decorations/Candy'
import { Portrait } from './components/ui/Portrait'

export default function App() {
  const [entered, setEntered] = useState(false)
  if (!entered) {
    return <main className="storybook grid place-items-center text-center">
      <Envelope onEnter={() => setEntered(true)} />
    </main>
  }
  return (
    <main className="storybook grid place-items-center text-center">
      <article className="keepsake" tabIndex={-1} ref={node => {
        if (node) {
          node.focus({ preventScroll: true })
          window.scrollTo(0, 0)
        }
      }}>
        <div className="frame">
          <Portrait photo={portraits[0]} sizes="(max-width: 560px) 53vw, 280px" priority />
        </div>
        <h1>{event.celebrant}</h1>
        <p className="ribbon">{event.title}</p>
        <time dateTime={event.date}>
          {new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: event.timezone })
            .format(new Date(event.date + 'T00:00:00Z'))}
        </time>
        {decorations.map(name => <Candy key={name} name={name} />)}
      </article>
    </main>
  )
}
