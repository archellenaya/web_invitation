import { portraits } from './assets'

interface LocationDetails {
  time: string | null
  name: string | null
  address: string | null
  mapsUrl: string | null
  embedUrl?: string | null
}

interface EventConfig {
  celebrant: string
  title: string
  date: string
  timezone: string
  startTime: string | null
  endTime: string | null
  ceremony: LocationDetails
  reception: LocationDetails & { dressCode: string | null }
  rsvp: { deadline: string | null; googleFormsUrl: string | null }
  musicPath: string | null
  music: { startOn: 'open-invitation'; loop: boolean; volume: number; controls: boolean }
  galleryPaths: string[]
  messages: {
    envelope: string
    welcome: string
    invitation: string[]
    eventDay: string
    afterEvent: string
    closing: string
    signature: string
  }
  features: { maps: boolean; gallery: boolean; music: boolean; rsvp: boolean }
}

// Public settings only. Use local HH:mm times and an ISO deadline with offset.
export const event: EventConfig = {
  celebrant: 'Aria Issabelle',
  title: '1st Birthday & Dedication',
  date: '2027-01-23',
  timezone: 'Asia/Manila',
  startTime: null,
  endTime: null,
  ceremony: { time: null, name: null, address: null, mapsUrl: null, embedUrl: null },
  reception: { time: null, name: null, address: null, mapsUrl: null, embedUrl: null, dressCode: null },
  rsvp: { deadline: null, googleFormsUrl: null },
  musicPath: '/audio/background-music.mp3',
  music: { startOn: 'open-invitation', loop: true, volume: 0.25, controls: true },
  galleryPaths: portraits.map(photo => photo.src),
  messages: {
    envelope: 'A Sweet Invitation Just for You!',
    welcome: "Welcome to Aria's Sweet Wonderland!",
    invitation: [
      'A little sprinkle of sweetness, a whole lot of love, and a year full of blessings!',
      'Join us as we celebrate our little sweetheart, Aria Issabelle, on her first birthday and dedication.',
      'Your presence will make this special day even sweeter!',
    ],
    eventDay: "Today is Aria's Special Day!",
    afterEvent: "Thank you for celebrating with Aria!",
    closing: 'Thank You for Being Part of My Sweetest Adventure!',
    signature: 'With love, Aria Issabelle and Family',
  },
  features: { maps: false, gallery: false, music: false, rsvp: false },
}
