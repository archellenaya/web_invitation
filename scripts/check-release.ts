// Read-only smoke test for the configured release. Never submit or share.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, devices, expect } from '@playwright/test'
import { loadEnv } from 'vite'

const env = loadEnv('production', process.cwd())
const site = new URL(env.VITE_SITE_URL || '')
assert(site.protocol === 'https:' && site.href === site.origin + '/', 'Set VITE_SITE_URL to the HTTPS root.')
const target = process.argv.includes('--preview') ? 'http://127.0.0.1:4173/' : site.href
const html = await readFile('dist/index.html', 'utf8')
const script = html.match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1]
assert(script, 'Build the production site before checking its release.')

const browser = await chromium.launch()
try {
  for (const profile of ['Desktop Chrome', 'Pixel 7']) {
    const page = await browser.newPage({ ...devices[profile], reducedMotion: 'reduce' })
    const response = await page.goto(target, { waitUntil: 'domcontentloaded' })
    assert(response?.ok() && page.url() === target, 'Verify the release URL and HTTP status.')
    const served = await page.locator('script[type=module]').first().getAttribute('src')
    console.log(profile, page.url(), served)
    if (served !== script) {
      console.error('Expected', script, 'Check the deployed commit and build settings.')
      process.exitCode = 1
      await page.close()
      continue
    }
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex')
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', site.href)
    const image = new URL((env.VITE_PREVIEW_IMAGE || '/images/aria-candyland.webp').replace('.webp', '.jpg'), site)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image.href)
    const preview = await page.request.get(new URL(image.pathname, target).href)
    assert(preview.ok() && preview.headers()['content-type']?.startsWith('image/jpeg'), 'Preview image unavailable.')

    await page.getByRole('button', { name: 'Open Invitation' }).click()
    await expect(page.locator('.closing')).toBeVisible()
    await expect(page.locator('.rsvp')).toBeVisible()
    await expect(page.locator('.gallery img').first()).toBeAttached()
    await expect(page.locator('audio')).toHaveJSProperty('paused', false)
    const card = page.locator('.occasion')
    await expect(card).toHaveCount(1)
    await card.scrollIntoViewIfNeeded()
    await expect(card.getByText(env.VITE_RECEPTION_ADDRESS, { exact: true })).toBeVisible()
    await expect(card.locator('iframe')).toHaveAttribute('src', env.VITE_CEREMONY_EMBED_URL)
    await expect(card.getByText('Get Directions')).toHaveAttribute('href', env.VITE_CEREMONY_MAPS_URL)
    const calendar = card.getByRole('link', { name: 'Add to Calendar' })
    await expect(calendar).toHaveAttribute('download', 'aria-celebration.ics')
    await expect(calendar).toHaveAttribute('href', /^data:text\/calendar/)
    await page.getByRole('button', { name: 'Back to Top' }).click()
    await expect(page.getByRole('article')).toBeFocused()
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Page overflow')
    await page.close()
    console.log(profile, 'passed')
  }
} finally {
  await browser.close()
}
