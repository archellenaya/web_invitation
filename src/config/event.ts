import { calendarSettings } from '../utils/schedule'
import { portraits } from './assets'

interface LocationDetails {
  endTime?: string | null
  time: string | null
  name: string | null
  address: string | null
  mapsUrl: string | null
  embedUrl?: string | null
  locationEnabled?: boolean
}

const narrationPaths = {
  opening: '/audio/narration/envelop_opening.mp3',
  welcome: '/audio/narration/welcome.mp3',
  invitation: '/audio/narration/Invitation.mp3',
  details: '/audio/narration/event_details.mp3',
  gallery: '/audio/narration/photo_gallery.mp3',
  rsvp: '/audio/narration/rsvp.mp3',
  closing: '/audio/narration/closing.mp3',
}
export type NarrationKey = keyof typeof narrationPaths

interface EventConfig {
  narration: { paths: typeof narrationPaths; volume: number; duckFactor: number; fadeMs: number }
  celebrant: string
  title: string
  date: string
  timezone: string
  startTime: string | null
  endTime: string | null
  ceremony: LocationDetails
  reception: LocationDetails & { dressCode: string | null }
  rsvp: { deadline: string | null; googleFormsUrl: string | null; entries: (string | null)[]; countOptions: string[] }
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

// Vite supplies public variables in the app. Playwright loads them in Node.
const env = import.meta.env ?? process.env
const setting = (value?: string) => value?.trim() || null

// Public settings only. Use local HH:mm times and an ISO deadline with offset.
export const event: EventConfig = {
  celebrant: 'Aria Issabelle',
  title: '1st Birthday & Dedication',
  ...calendarSettings(setting(env.VITE_EVENT_DATE), setting(env.VITE_EVENT_TIMEZONE)),
  startTime: setting(env.VITE_EVENT_START_TIME),
  endTime: setting(env.VITE_EVENT_END_TIME),
  ceremony: {
    endTime: setting(env.VITE_CEREMONY_END_TIME),
    time: setting(env.VITE_CEREMONY_TIME),
    name: setting(env.VITE_CHURCH_NAME),
    address: setting(env.VITE_CHURCH_ADDRESS),
    locationEnabled: env.VITE_CEREMONY_LOCATION_ENABLED !== 'false',
    mapsUrl: setting(env.VITE_CEREMONY_MAPS_URL),
    embedUrl: setting(env.VITE_CEREMONY_EMBED_URL),
  },
  reception: {
    endTime: setting(env.VITE_RECEPTION_END_TIME),
    time: setting(env.VITE_RECEPTION_TIME),
    name: setting(env.VITE_RECEPTION_VENUE),
    address: setting(env.VITE_RECEPTION_ADDRESS),
    locationEnabled: env.VITE_RECEPTION_LOCATION_ENABLED !== 'false',
    mapsUrl: setting(env.VITE_RECEPTION_MAPS_URL),
    embedUrl: setting(env.VITE_RECEPTION_EMBED_URL),
    dressCode: setting(env.VITE_DRESS_CODE),
  },
  rsvp: {
    deadline: setting(env.VITE_RSVP_DEADLINE),
    googleFormsUrl: setting(env.VITE_RSVP_FORM_URL),
    countOptions: setting(env.VITE_RSVP_COUNT_OPTIONS)?.split(',').map(n => n.trim()) ?? [],
    entries: [
      setting(env.VITE_RSVP_ATTENDANCE_ENTRY),
      setting(env.VITE_RSVP_ADULTS_ENTRY),
      setting(env.VITE_RSVP_CHILDREN_ENTRY),
    ],
  },
  narration: { paths: narrationPaths, volume: 1, duckFactor: 0.2, fadeMs: 350 },
  musicPath: '/audio/background-music.mp3',
  music: { startOn: 'open-invitation', loop: true, volume: 0.25, controls: true },
  galleryPaths: portraits.map(photo => photo.src),
  messages: {
    envelope: 'A Sweet Invitation Just for You!',
    welcome: "Welcome to Aria's Sweet Candyland!",
    invitation: [
      'A little sprinkle of sweetness, a whole lot of love, and a year full of blessings!',
      'Join us as we celebrate our little sweetheart, Aria Issabelle, on her first birthday and dedication.',
      'Your presence will make this special day even sweeter!',
    ],
    eventDay: "Today is Aria's Special Day!",
    afterEvent: "Thank you for celebrating with Aria!",
    closing: 'Thank You for Being Part of My Sweetest Adventure!',
    signature: 'With love, Aria Issabelle',
  },
  features: { maps: env.VITE_MAPS_ENABLED === 'true', gallery: true, music: true, rsvp: true },
}

const { ceremony, reception } = event
export const sharedVenue = !!ceremony.name && ceremony.name === reception.name &&
  (!ceremony.address || !reception.address || ceremony.address === reception.address)

if (sharedVenue) {
  ceremony.address ??= reception.address
  reception.address ??= ceremony.address
}
