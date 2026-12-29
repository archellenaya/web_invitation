import { useState } from 'react'
import { calendarFile } from '../utils/calendar'
import { CalendarPlus, Navigation } from 'lucide-react'
import { Candy } from '../components/decorations/Candy'
import { event } from '../config/event'
import { mapLinks } from '../utils/maps'
import { createSchedule, displayTime } from '../utils/schedule'

const date = createSchedule(event).dateLabel

function EventCard({ ceremony }: { ceremony: boolean }) {
  const place = ceremony ? event.ceremony : event.reception
  const title = ceremony ? 'Dedication Ceremony' : 'First Birthday Celebration'
  const kind = ceremony ? 'ceremony' : 'reception'
  const [calendar] = useState(() => calendarFile(event, kind, Date.now()))
  const { embed, directions } = mapLinks(place, event.features.maps)
  const fields = [
    ['Date', date],
    ['Time', displayTime(place.time)],
    ['Venue', place.name],
    ['Address', place.address],
  ]
  if (!ceremony) fields.push(['Dress code', event.reception.dressCode])

  return (
    <section aria-label={title} className="occasion">
      {ceremony ? <Chapel /> : <Candy name="candy-castle" />}
      <h2>{title}</h2>
      <dl>
        {fields.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value?.trim() || 'To be announced'}</dd></div>
        ))}
      </dl>
      {embed && <iframe loading="lazy" title={title + ' map'} src={embed}
        referrerPolicy="no-referrer" allowFullScreen />}
      {directions && <a href={directions} target="_blank" rel="noopener noreferrer">
        <Navigation size={18} aria-hidden="true" /> Get Directions
      </a>}
      {calendar && <a className="calendar" download={'aria-' + kind + '.ics'}
        href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendar)}>
        <CalendarPlus size={18} aria-hidden="true" /> Add to Calendar
      </a>}
    </section>
  )
}

export function EventCards() {
  return (
    <div className="occasions">
      <EventCard ceremony />
      <EventCard ceremony={false} />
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
