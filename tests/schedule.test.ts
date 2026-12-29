import { expect, test } from 'vitest'
import { event } from '../src/config/event'
import { createSchedule, displayTime } from '../src/utils/schedule'
import { mapLinks } from '../src/utils/maps'

const sample = { ...event, startTime: '10:00', endTime: '13:00' }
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
  expect(createSchedule(event).at(0).seconds).toBeNull()
  expect(createSchedule({ ...sample, startTime: '24:00' }).at(0).seconds).toBeNull()
  expect(createSchedule({ ...sample, date: '2027-02-30' }).at(0).seconds).toBeNull()
  expect(displayTime('00:15')).toBe('12:15 AM')
  expect(displayTime('12:30')).toBe('12:30 PM')
  expect(displayTime('14:05')).toBe('2:05 PM')
})

test('rejects unsafe maps and separates directions from embeds', () => {
  for (const mapsUrl of ['javascript:alert(1)', 'https://www.google.com.evil.test/maps/place/abc', 'https://www.google.com/maps/embed']) {
    expect(mapLinks({ ...event.ceremony, mapsUrl }, true)).toEqual({ embed: null, directions: null })
  }
  const place = { ...event.ceremony, address: 'A & B', embedUrl: 'https://www.google.com/maps/embed?pb=!1m1' }
  expect(mapLinks(place, false)).toEqual({
    embed: null, directions: 'https://www.google.com/maps/dir/?api=1&destination=A%20%26%20B',
  })
  expect(mapLinks(place, true).embed).toBe(place.embedUrl)
})
