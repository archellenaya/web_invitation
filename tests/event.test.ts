import { portraits } from '../src/config/assets'
import { responderUrl, cutoff } from '../src/utils/rsvp'
import { expect, test } from 'vitest'
import { validTime } from '../src/utils/schedule'
import { mapLinks } from '../src/utils/maps'
import { event } from '../src/config/event'

test('uses the confirmed invitation details', () => {
  expect(event).toMatchObject({
    celebrant: 'Aria Issabelle',
    title: '1st Birthday & Dedication',
    date: '2027-01-23',
    timezone: 'Asia/Manila',
  })
  expect(event.messages.invitation).toHaveLength(3)
})

test('configured schedule and map fields are usable when provided', () => {
  for (const time of [event.startTime, event.endTime, event.ceremony.time, event.reception.time]) {
    if (time !== null) expect(validTime(time)).toBe(true)
  }
  if (event.startTime && event.endTime) expect(event.startTime < event.endTime).toBe(true)
  for (const place of [event.ceremony, event.reception]) {
    if (place.locationEnabled === false) {
      expect(mapLinks(place, true)).toEqual({ embed: null, directions: null })
      continue
    }
    if (place.mapsUrl) {
      const links = mapLinks({ ...place, address: null, embedUrl: null }, true)
      expect(links.directions ?? links.embed).toBeTruthy()
    }
    if (place.embedUrl) expect(mapLinks({ ...place, mapsUrl: null }, true).embed).toBeTruthy()
  }
})

test('uses an official responder link and unambiguous deadline when configured', () => {
  if (event.rsvp.googleFormsUrl) expect(responderUrl(event.rsvp.googleFormsUrl)).toBeTruthy()
  expect(cutoff(event.rsvp.deadline)).not.toBeNaN()
  expect(event).toMatchObject({
    features: { gallery: true, music: true, rsvp: true },
  })
})

test('registers all unique supplied portraits and the soundtrack', () => {
  expect(new Set(portraits.map(photo => photo.src)).size).toBe(portraits.length)
  expect(event.musicPath).toBe('/audio/background-music.mp3')
  expect(event.music).toEqual({ startOn: 'open-invitation', loop: true, volume: 0.25, controls: true })
})
