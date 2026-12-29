import { expect, test } from 'vitest'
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

test('leaves unconfirmed schedules, destinations and services unset', () => {
  const location = { time: null, name: null, address: null, mapsUrl: null }
  expect(event).toMatchObject({
    startTime: null,
    endTime: null,
    ceremony: location,
    reception: { ...location, dressCode: null },
    rsvp: { deadline: null, googleFormsUrl: null },
    features: { maps: false, gallery: false, music: false, rsvp: false },
  })
})

test('registers five unique supplied portraits and the soundtrack', () => {
  expect(new Set(event.galleryPaths).size).toBe(5)
  expect(event.musicPath).toBe('/audio/background-music.mp3')
  expect(event.music).toEqual({ startOn: 'open-invitation', loop: true, volume: 0.25, controls: true })
})
