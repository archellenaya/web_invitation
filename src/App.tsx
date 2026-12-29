import { event } from './config/event'
import { portraits, decorations } from './config/assets'
import { Candy } from './components/decorations/Candy'
import { Portrait } from './components/ui/Portrait'

export default function App() {
  return (
    <main className="storybook grid place-items-center text-center">
      <article className="keepsake">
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
