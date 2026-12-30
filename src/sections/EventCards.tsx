import { useState } from 'react'
import { calendarFile } from '../utils/calendar'
import { CalendarPlus, Check, Navigation } from 'lucide-react'
import { Candy } from '../components/decorations/Candy'
import { event, sharedVenue } from '../config/event'
import { mapLinks } from '../utils/maps'
import { createSchedule, displayTime } from '../utils/schedule'

const date = createSchedule(event).dateLabel

const titles = { ceremony: 'Dedication Ceremony', reception: 'First Birthday Celebration' }
type Kind = keyof typeof titles

function CalendarLink({ kind }: { kind: Kind | 'celebration' }) {
  const [calendar] = useState(() => calendarFile(event, kind, Date.now()))
  if (!calendar) return null
  return (
    <a className="calendar" download={'aria-' + kind + '.ics'}
      href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar)}>
      <CalendarPlus size={18} aria-hidden="true" />
      Add to Calendar
    </a>
  )
}

const dressColors = new Map([
  ['pastel pink', '#ffb6cf'],
  ['lavender', '#cdb4ff'],
  ['baby blue', '#a9d9ff'],
  ['mint green', '#a8e6cf'],
  ['peach', '#ffcaab'],
])

function DressCode() {
  const [selected, setSelected] = useState<string | null>(null)
  const code = event.reception.dressCode?.trim()
  if (!code) return 'To be announced'

  const colors = code.split(/,\s*(?:or\s+)?|\s+or\s+/i).map(token => {
    const name = token.trim()
    return { name, backgroundColor: dressColors.get(name.toLowerCase()) }
  })
  return (
    <>
      {code}
      {colors.every(color => color.backgroundColor) && (
        <>
          <div className="dress-palette" role="group" aria-label="Dress code colors">
            {colors.map(({ name, backgroundColor }, index) => (
              <button key={index} type="button" aria-label={name} aria-pressed={selected === name}
                style={{ backgroundColor }} onClick={() => setSelected(selected === name ? null : name)}>
                {selected === name && <Check size={24} strokeWidth={3} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <p role="status">{selected ?? 'Select a color to see its name'}</p>
        </>
      )}
    </>
  )
}

function EventCard({ kinds }: { kinds: Kind[] }) {
  const place = event[kinds[0]]
  const title = kinds.map(kind => titles[kind]).join(' & ')
  const { embed, directions } = mapLinks(place, event.features.maps)
  const fields = [
    ['Date', date],
    ...(sharedVenue && event.ceremony.time !== event.reception.time
      ? [['Dedication', displayTime(event.ceremony.time)], ['Birthday', displayTime(event.reception.time)]]
      : [['Time', displayTime(place.time)]]),
    ['Venue', place.name],
    ['Address', place.address],
  ]

  return (
    <section aria-label={title} className="occasion">
      <div className="venue-art" aria-hidden="true">
        {kinds.includes('ceremony') && <Candy name="chapel" lazy />}
        {kinds.includes('reception') && <span className="cake"><Candy name="birthday-cake" lazy /><i className="flame" /></span>}
      </div>
      <h2>{title}</h2>
      <dl>
        {fields.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value?.trim() || 'To be announced'}</dd></div>
        ))}
      </dl>
      {kinds.includes('reception') && (
        <section className="dress-code">
          <h3>Dress code</h3>
          <DressCode />
        </section>
      )}
      {embed && <iframe loading="lazy" title={title + ' map'} src={embed}
        referrerPolicy="no-referrer" allowFullScreen />}
      {directions && <a href={directions} target="_blank" rel="noopener noreferrer">
        <Navigation size={18} aria-hidden="true" /> Get Directions
      </a>}
      <div className="calendar-links">
        <CalendarLink kind={sharedVenue ? 'celebration' : kinds[0]} />
      </div>
    </section>
  )
}

export function EventCards() {
  return (
    <div id="event-details" tabIndex={-1} role="region" aria-label="Event details" data-narration="details" className="occasions">
      {sharedVenue ? <EventCard kinds={['ceremony', 'reception']} /> : <>
        <EventCard kinds={['ceremony']} />
        <EventCard kinds={['reception']} />
      </>}
    </div>
  )
}
