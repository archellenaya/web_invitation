import { defineConfig } from '@playwright/test'
import { loadEnv } from 'vite'

Object.assign(process.env, loadEnv('production', process.cwd(), 'VITE_'))

const baseURL = 'http://127.0.0.1:4173'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: { baseURL },
  workers: 2,
  projects: (['chromium', 'firefox', 'webkit'] as const).map(browserName => ({
    name: browserName, use: { browserName },
  })),
  webServer: [{
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
  }, {
    command: "npm run dev -- --mode fixture --host 127.0.0.1 --port 5174 --strictPort",
    url: 'http://127.0.0.1:5174',
    env: {
      VITE_RSVP_FORM_URL: 'https://docs.google.com/forms/d/e/test-form/viewform',
      VITE_RSVP_COUNT_OPTIONS: '',
      VITE_RSVP_DEADLINE: '2027-01-15T18:00:00+08:00',
      VITE_RSVP_ATTENDANCE_ENTRY: 'entry.101',
      VITE_RSVP_ADULTS_ENTRY: 'entry.102',
      VITE_RSVP_CHILDREN_ENTRY: 'entry.103',
      VITE_EVENT_START_TIME: '10:00',
      VITE_EVENT_END_TIME: '13:00',
      VITE_MAPS_ENABLED: 'true',
      VITE_CEREMONY_LOCATION_ENABLED: 'true',
      VITE_RECEPTION_LOCATION_ENABLED: 'true',
      VITE_CEREMONY_TIME: '10:00',
      VITE_CHURCH_NAME: 'Test chapel',
      VITE_CEREMONY_MAPS_URL: 'https://maps.app.goo.gl/testChapel',
      VITE_CEREMONY_EMBED_URL: 'https://www.google.com/maps/embed?pb=!1m1',
      VITE_RECEPTION_TIME: '11:30',
      VITE_RECEPTION_VENUE: 'Test hall',
      VITE_RECEPTION_ADDRESS: 'Test Hall',
      VITE_RECEPTION_MAPS_URL: '',
      VITE_RECEPTION_EMBED_URL: 'https://www.google.com/maps/embed?pb=!1m2',
      VITE_DRESS_CODE: 'Pastel',
    },
  }],
})
