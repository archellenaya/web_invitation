import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { resolveMapSettings } from './scripts/map-settings.ts'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import { portraits } from './src/config/assets.ts'

export default defineConfig(({ mode }) => {
  if (mode === 'production') {
    const profile = parseEnv(readFileSync('.env.example', 'utf8'))
    // Older Render services still have sample venues and no canonical URL.
    const legacy = process.env.RENDER === 'true' && !process.env.VITE_SITE_URL
    if (legacy) {
      for (const [key, value] of Object.entries(profile)) {
        if (key.startsWith('VITE_') && value !== undefined) process.env[key] = value
      }
    }
    const saved = legacy ? profile : { ...profile, ...loadEnv(mode, process.cwd(), 'SAVED_') }
    resolveMapSettings(process.env, saved)
  }
  const env = loadEnv(mode, process.cwd())
  const site = env.VITE_SITE_URL ? new URL(env.VITE_SITE_URL) : null
  if (site && (site.protocol !== 'https:' || site.username || site.password || site.search || site.hash)) {
    throw new Error('Use a public HTTPS invitation URL without credentials, query or fragment.')
  }
  const photo = portraits.find(p => p.src === (env.VITE_PREVIEW_IMAGE || portraits[0].src))
  if (!photo) throw new Error('Choose a registered portrait for VITE_PREVIEW_IMAGE.')
  const preview = photo.src.replace('.webp', '.jpg')
  const metadata: Record<string, string> = {
    'og:type': 'website',
    'og:title': "Aria Issabelle's 1st Birthday & Dedication",
    'og:description': 'Join us for a magical Candyland celebration!',
    'og:image': site ? new URL(preview, site).href : preview,
    'og:image:type': 'image/jpeg',
    'og:image:alt': photo.alt,
    'og:image:width': String(photo.width),
    'og:image:height': String(photo.height),
    'event:start_time': env.VITE_EVENT_DATE || '2027-01-23',
  }
  if (site) metadata['og:url'] = site.href
  const twitter = {
    'twitter:card': 'summary_large_image',
    'twitter:title': metadata['og:title'],
    'twitter:description': metadata['og:description'],
    'twitter:image': metadata['og:image'],
    'twitter:image:alt': photo.alt,
  }
  return {
    server: mode === 'fixture' ? { hmr: false, watch: null } : {},
    plugins: [react(), tailwindcss(), {
      name: 'invitation-preview',
      transformIndexHtml() {
        return [
          ...Object.entries(metadata).map(([property, content]) => ({ tag: 'meta', attrs: { property, content } })),
          ...Object.entries(twitter).map(([name, content]) => ({ tag: 'meta', attrs: { name, content } })),
        ]
      },
    }],
    test: { include: ['tests/**/*.test.ts'] },
  }
})
