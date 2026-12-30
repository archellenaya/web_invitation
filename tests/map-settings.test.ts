import { expect, test } from 'vitest'
import { resolveMapSettings } from '../scripts/map-settings'
import { mapLinks } from '../src/utils/maps'
import { event } from '../src/config/event'

test('hosted literal references resolve to the saved pin and embed before address fallback', () => {
  const saved = {
    SAVED_MAPS_URL: 'https://maps.app.goo.gl/SharedPin',
    SAVED_EMBED_URL: 'https://www.google.com/maps/embed?pb=!1m1',
  }
  const settings = {
    VITE_CEREMONY_MAPS_URL: '${SAVED_MAPS_URL}',
    VITE_CEREMONY_EMBED_URL: '${SAVED_EMBED_URL}',
    VITE_RECEPTION_MAPS_URL: 'https://maps.app.goo.gl/OtherPin',
    VITE_RECEPTION_EMBED_URL: '',
  }
  resolveMapSettings(settings, saved)
  expect(mapLinks({
    ...event.ceremony, locationEnabled: true, address: 'Street address',
    mapsUrl: settings.VITE_CEREMONY_MAPS_URL, embedUrl: settings.VITE_CEREMONY_EMBED_URL,
  }, true)).toEqual({ directions: saved.SAVED_MAPS_URL, embed: saved.SAVED_EMBED_URL })
  expect(settings.VITE_RECEPTION_MAPS_URL).toBe('https://maps.app.goo.gl/OtherPin')
  expect(settings.VITE_RECEPTION_EMBED_URL).toBe('')
})
