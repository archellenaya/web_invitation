import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import { portraits } from './src/config/assets.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const site = env.VITE_SITE_URL ? new URL(env.VITE_SITE_URL) : null
  if (site && (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash)) {
    throw new Error('Use a public HTTPS invitation URL without credentials, query or fragment.')
  }
  const photo = portraits.find(p => p.src === (env.VITE_PREVIEW_IMAGE || portraits[0].src))
  if (!photo) throw new Error('Choose a registered portrait for VITE_PREVIEW_IMAGE.')
  const metadata: Record<string, string> = {
    'og:type': 'website',
    'og:title': "Aria Issabelle's 1st Birthday & Dedication",
    'og:description': 'Join us for a magical Candyland celebration!',
    'og:image': site ? new URL(photo.src, site).href : photo.src,
    'og:image:alt': photo.alt,
    'og:image:width': String(photo.width),
    'og:image:height': String(photo.height),
    'event:start_time': env.VITE_EVENT_DATE || '2027-01-23',
  }
  if (site) metadata['og:url'] = site.href
  return {
    server: mode === 'fixture' ? { hmr: false, watch: null } : {},
    plugins: [react(), tailwindcss(), {
      name: 'invitation-preview',
      transformIndexHtml() {
        return Object.entries(metadata).map(([property, content]) => ({
          tag: 'meta', attrs: { property, content },
        }))
      },
    }],
    test: { include: ['tests/**/*.test.ts'] },
  }
})
