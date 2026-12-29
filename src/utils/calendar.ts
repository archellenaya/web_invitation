import type { event } from '../config/event'
import { createSchedule } from './schedule'
import { mapLinks } from './maps'

function escapeText(text: string) {
  return text.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n')
}

// Fold at 75 UTF-8 bytes without splitting a character.
function fold(line: string) {
  const encoder = new TextEncoder()
  let bytes = 0
  let result = ''
  for (const char of line) {
    const size = encoder.encode(char).length
    if (bytes + size > 75) {
      result += '\r\n '
      bytes = 1
    }
    bytes += size
    result += char
  }
  return result
}

function stamp(ms: number) {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace('.000', '')
}

export function calendarFile(config: typeof event, kind: 'ceremony' | 'reception', now: number) {
  const place = config[kind]
  const { instant } = createSchedule(config)
  const start = instant(place.time)
  const end = instant(place.endTime ?? null)
  if (start === null || !place.name?.trim()) return null
  if (place.endTime && (end === null || end <= start)) return null

  const title = kind === 'ceremony' ? 'Dedication Ceremony' : 'First Birthday Celebration'
  const location = [place.name, place.address].filter(Boolean).join(', ')
  const { directions } = mapLinks(place, false)
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aria Invitation//EN',
    'BEGIN:VEVENT', 'UID:aria-' + config.date + '-' + kind + '@invitation.local',
    'DTSTAMP:' + stamp(now), 'DTSTART:' + stamp(start),
    ...(end === null ? [] : ['DTEND:' + stamp(end)]),
    'SUMMARY:' + escapeText(config.celebrant + ' — ' + title),
    'LOCATION:' + escapeText(location),
    ...(directions ? ['URL:' + directions] : []),
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}
