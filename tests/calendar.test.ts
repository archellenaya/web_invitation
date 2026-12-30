import { expect, test } from 'vitest'
import ICAL from 'ical.js'
import { event } from '../src/config/event'
import { calendarFile } from '../src/utils/calendar'

test('invalid or missing details suppress calendar downloads', () => {
  for (const change of [{ time: null }, { time: '25:12' }, { name: null }, { endTime: '08:00' }]) {
    const ceremony = { ...event.ceremony, time: '10:00', name: 'Test', ...change }
    expect(calendarFile({ ...event, ceremony }, 'ceremony', 0)).toBeNull()
  }
})

test('calendar import preserves UTF-8, escaped punctuation and optional Manila end', () => {
  const name = 'Resort; '.repeat(12) + '🌷, Hall'
  const ceremony = { ...event.ceremony, time: '10:00', endTime: '11:30', name, address: 'Room 1\nNorth' }
  const file = calendarFile({ ...event, ceremony }, 'ceremony', 0)!
  for (const line of file.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75)
  const item = new ICAL.Event(new ICAL.Component(ICAL.parse(file)).getFirstSubcomponent('vevent')!)
  expect(item.location).toBe(name + ', Room 1\nNorth')
  expect(item.endDate.toJSDate().toISOString()).toBe('2027-01-23T03:30:00.000Z')
  const open = calendarFile({ ...event, ceremony: { ...ceremony, endTime: null } }, 'ceremony', 0)
  expect(open).not.toContain('DTEND')
})

test('the shared 10 AM Manila start imports as 02:00 UTC with no invented duration', () => {
  const place = { ...event.ceremony, name: 'Jericho’s Grandalay Resort', time: '10:00', endTime: null }
  const config = { ...event, ceremony: place, reception: { ...place, dressCode: null } }
  for (const kind of ['ceremony', 'reception'] as const) {
    const file = calendarFile(config, kind, 0)!
    expect(file).toContain('DTSTART:20270123T020000Z')
    expect(file).not.toMatch(/DTEND|DURATION/)
  }
})

test('one shared download preserves different starts if the schedule changes', () => {
  const ceremony = { ...event.ceremony, name: 'Resort', time: '10:00', endTime: null }
  const reception = { ...event.reception, name: 'Resort', time: '11:30', endTime: null }
  const file = calendarFile({ ...event, ceremony, reception }, 'celebration', 0)!
  const entries = new ICAL.Component(ICAL.parse(file)).getAllSubcomponents('vevent')
  expect(entries.map(entry => new ICAL.Event(entry).startDate.toJSDate().getUTCHours())).toEqual([2, 3])
})
