import { expect, test } from 'vitest'
import { event } from '../src/config/event'
import { calendarSettings, createSchedule, displayTime } from '../src/utils/schedule'
import { mapLinks } from '../src/utils/maps'

const sample = { date: event.date, timezone: event.timezone, startTime: '10:00', endTime: '13:00' }
const schedule = createSchedule(sample)

test('Manila boundaries and clamping are independent of local timezone', () => {
  expect(schedule.at(Date.parse('2027-01-22T15:59:59Z'))).toEqual({ today: false, seconds: 36001, ended: false })
  expect(schedule.at(Date.parse('2027-01-22T16:00:00Z'))).toEqual({ today: true, seconds: 36000, ended: false })
  expect(schedule.at(Date.parse('2027-01-23T01:59:59.999Z')).seconds).toBe(1)
  expect(schedule.at(Date.parse('2027-01-23T02:00:00Z')).seconds).toBe(0)
  expect(schedule.at(Date.parse('2027-01-23T04:59:59Z')).ended).toBe(false)
  expect(schedule.at(Date.parse('2027-01-23T05:00:00Z')).ended).toBe(true)
  expect(schedule.at(Date.parse('2027-01-24T05:00:00Z'))).toEqual({ seconds: 0, ended: true, today: false })
})

test('missing or invalid settings never create a countdown', () => {
  expect(createSchedule({ ...sample, startTime: null }).at(0).seconds).toBeNull()
  expect(createSchedule({ ...sample, startTime: '24:00' }).at(0).seconds).toBeNull()
  expect(createSchedule({ ...sample, date: '2027-02-30' }).at(0).seconds).toBeNull()
  expect(displayTime('00:15')).toBe('12:15 AM')
  expect(displayTime('12:30')).toBe('12:30 PM')
  expect(displayTime('14:05')).toBe('2:05 PM')
})

const blank = { time: null, name: null, address: null, mapsUrl: null }

test('rejects unsafe maps and separates directions from embeds', () => {
  for (const mapsUrl of ['javascript:alert(1)', 'https://www.google.com.evil.test/maps/place/abc', 'https://www.google.com/maps/embed']) {
    expect(mapLinks({ ...blank, mapsUrl }, true)).toEqual({ embed: null, directions: null })
  }
  const place = { ...blank, address: 'A & B', embedUrl: 'https://www.google.com/maps/embed?pb=!1m1' }
  expect(mapLinks(place, false)).toEqual({
    embed: null, directions: 'https://www.google.com/maps/dir/?api=1&destination=A%20%26%20B',
  })
  expect(mapLinks(place, true).embed).toBe(place.embedUrl)
})

test('empty destination links cannot override the confirmed address', () => {
  for (const path of ['dir/', 'place/', 'search/?query=%20', 'embed?pb=!', 'unknown']) {
    const mapsUrl = 'https://www.google.com/maps/' + path
    expect(mapLinks({ ...blank, mapsUrl }, true)).toEqual({ embed: null, directions: null })
    expect(mapLinks({ ...blank, mapsUrl, address: 'Test Hall' }, true).directions)
      .toBe('https://www.google.com/maps/dir/?api=1&destination=Test%20Hall')
  }
})

test('supported destination links work independently of embedded maps', () => {
  for (const path of ['place/Test', 'search/?api=1&query=Test', 'dir/?api=1&destination=Test',
    'dir//Test', '@14.5,121.0,10z', '?q=Test']) {
    const mapsUrl = 'https://www.google.com/maps/' + path
    expect(mapLinks({ ...blank, mapsUrl }, false)).toEqual({ embed: null, directions: mapsUrl })
  }
})

test('malformed calendar overrides fall back to confirmed event details', () => {
  const confirmed = { date: '2027-01-23', timezone: 'Asia/Manila' }
  expect(calendarSettings(null, null)).toEqual(confirmed)
  expect(calendarSettings('2027-02-30', 'Invalid/Zone')).toEqual(confirmed)
  expect(calendarSettings('bad date', 'Asia/Manila')).toEqual(confirmed)
  expect(calendarSettings('2027-02-01', 'Asia/Manila').date).toBe('2027-02-01')
})

test('an end before either gathering cannot trigger an early thank-you', () => {
  const afternoon = Date.parse('2027-01-23T06:00:00Z')
  for (const gathering of ['ceremony', 'reception']) {
    for (const time of ['13:01', '14:00']) {
      const schedule = createSchedule({ ...sample, [gathering]: { time } })
      expect(schedule.at(afternoon)).toEqual({ seconds: 0, today: true, ended: false })
    }
  }
})

test('a disabled location hides its map and address fallback independently', () => {
  const place = { ...blank, address: 'Test Hall', embedUrl: 'https://www.google.com/maps/embed?pb=!1m2' }
  expect(mapLinks({ ...place, locationEnabled: false }, true)).toEqual({ embed: null, directions: null })
  expect(mapLinks({ ...place, locationEnabled: true }, false).directions).toContain('Test%20Hall')
})

test('coordinate embeds accept real bounds and reject impossible pins', () => {
  const frame = (pin: string) => mapLinks({
    ...blank, embedUrl: 'https://www.google.com/maps/embed?pb=!1m2!2m1!1s' + pin,
  }, true).embed
  expect(frame('7.52,125.63')).toBeTruthy()
  expect(frame('123.456789,10.1234567')).toBeNull()
  expect(frame('10,-181')).toBeNull()
})

test('a confirmed end coinciding with reception takes effect at 2 PM Manila', () => {
  const shared = createSchedule({ ...sample, endTime: '14:00', reception: { time: '14:00' } })
  expect(shared.at(Date.parse('2027-01-23T05:59:59Z')).ended).toBe(false)
  expect(shared.at(Date.parse('2027-01-23T06:00:00Z')).ended).toBe(true)
})
