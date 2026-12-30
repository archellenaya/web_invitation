import { useState } from 'react'
import { calendarFile } from '../utils/calendar'
import { CalendarPlus, Navigation } from 'lucide-react'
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
  const code = event.reception.dressCode?.trim()
  if (!code) return 'To be announced'

  const colors = code.split(/,\s*(?:or\s+)?|\s+or\s+/i).map(name => dressColors.get(name.trim().toLowerCase()))
  return (
    <>
      {code}
      {colors.every(Boolean) && (
        <span className="dress-palette" aria-hidden="true">
          {colors.map((backgroundColor, index) => <span key={index} style={{ backgroundColor }} />)}
        </span>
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
        {kinds.includes('ceremony') && <Chapel />}
        {kinds.includes('reception') && <Candy name="candy-castle" />}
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
    <div data-narration="details" className="occasions">
      {sharedVenue ? <EventCard kinds={['ceremony', 'reception']} /> : <>
        <EventCard kinds={['ceremony']} />
        <EventCard kinds={['reception']} />
      </>}
    </div>
  )
}

function Chapel() {
  return (
    <svg viewBox="0 0 112 112" aria-hidden="true" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M56 4v18M49 10h14" strokeWidth="4" />
      <path d="M10 72h92v30H10z" fill="#fff1cd" />
      <path d="M4 73l17-24h70l17 24z" fill="#cdb4ff" />
      <path d="M32 102V48l24-25 24 25v54Z" fill="#ffe5f2" />
      <path d="M26 51l30-33 30 33-5 5-25-27-25 27Z" fill="#ffa1cb" />
      <circle cx="56" cy="52" r="9" fill="#fff1a8" />
      <path d="M47 52h18M56 43v18" />
      <path d="M44 102V82a12 12 0 0 1 24 0v20Z" fill="#cfb3fa" />
      <path d="M56 71v31M6 103h100" />
      <path d="M16 93v-8a5 5 0 0 1 10 0v8Zm70 0v-8a5 5 0 0 1 10 0v8Z" fill="#bde0fe" />
    </svg>
  )
}
