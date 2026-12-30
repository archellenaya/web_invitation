import { test, expect } from './browser'
import { readFile } from 'node:fs/promises'
import ICAL from 'ical.js'
import { event, sharedVenue } from '../src/config/event'

test('raw preview tags, noindex and favicon work without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto(baseURL!)
  const meta = (name: string) => page.locator('meta[property="' + name + '"]')
  await expect(meta('og:title')).toHaveAttribute('content', "Aria Issabelle's 1st Birthday & Dedication")
  await expect(meta('og:description')).toHaveAttribute('content', 'Join us for a magical Candyland celebration!')
  await expect(meta('event:start_time')).toHaveAttribute('content', event.date)
  await expect(page.locator('[name=robots]')).toHaveAttribute('content', 'noindex')
  const image = await meta('og:image').getAttribute('content')
  if (process.env.VITE_SITE_URL) {
    const site = new URL(process.env.VITE_SITE_URL)
    await expect(meta('og:url')).toHaveAttribute('content', site.href)
    expect(image).toBe(new URL((process.env.VITE_PREVIEW_IMAGE || event.galleryPaths[0]).replace('.webp', '.jpg'), site).href)
  }
  const path = new URL(image!, baseURL).pathname
  expect(event.galleryPaths).toContain(path.replace('.jpg', '.webp'))
  await expect(meta('og:image:type')).toHaveAttribute('content', 'image/jpeg')
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image!)
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  for (const asset of [path, '/candy.svg']) {
    const response = await page.request.get(new URL(asset, baseURL).href)
    expect(response.ok()).toBe(true)
    if (asset === path) expect(response.headers()['content-type']).toContain('image/jpeg')
  }
  await page.close()
})

test('a shared celebration downloads once with both event names and the Manila start', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  if (sharedVenue) {
    const link = page.getByRole('link', { name: 'Add to Calendar' })
    await expect(link).toHaveCount(1)
    const download = page.waitForEvent('download')
    await link.click()
    const file = await download
    expect(file.suggestedFilename()).toBe('aria-celebration.ics')
    const content = await readFile(await file.path(), 'utf8')
    const entries = new ICAL.Component(ICAL.parse(content)).getAllSubcomponents('vevent')
    expect(entries).toHaveLength(1)
    const item = new ICAL.Event(entries[0])
    expect(item.summary).toContain('Dedication Ceremony & First Birthday Celebration')
    expect(item.location).toContain(event.ceremony.name)
    if (event.ceremony.address) expect(item.location).toContain(event.ceremony.address)
    expect(item.startDate.toJSDate()).toEqual(new Date(event.date + 'T10:00:00+08:00'))
    expect(content).not.toContain('DTEND')
    return
  }
  const ids = new Set<string>()
  let available = 0
  for (const kind of ['ceremony', 'reception'] as const) {
    const link = page.locator('a[download="aria-' + kind + '.ics"]')
    if (!event[kind].name || !event[kind].time) {
      await expect(link).toHaveCount(0)
      continue
    }
    available++
    const download = page.waitForEvent('download')
    await link.click()
    const file = await download
    expect(file.suggestedFilename()).toBe('aria-' + kind + '.ics')
    const content = await readFile(await file.path(), 'utf8')
    const item = new ICAL.Event(new ICAL.Component(ICAL.parse(content)).getFirstSubcomponent('vevent')!)
    ids.add(item.uid)
    expect(item.summary).toContain(kind === 'ceremony' ? 'Dedication Ceremony' : 'First Birthday Celebration')
    expect(item.location).toContain(event[kind].name)
    if (event[kind].address) expect(item.location).toContain(event[kind].address)
    const instant = (time: string) => new Date(event.date + 'T' + time + ':00+08:00')
    expect(item.startDate.toJSDate()).toEqual(instant(event[kind].time!))
    const end = event[kind].endTime
    if (end) expect(item.endDate.toJSDate()).toEqual(instant(end))
    else expect(content).not.toContain('DTEND')
  }
  expect(ids.size).toBe(available)
})

for (const mode of ['native', 'cancel', 'clipboard', 'denied']) {
  test('closing keyboard navigation and sharing — ' + mode, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.addInitScript(mode => {
      Object.defineProperty(navigator, 'share', { value: mode === 'native' || mode === 'cancel'
        ? async (payload: ShareData) => {
          if (mode === 'cancel') throw new DOMException('Canceled', 'AbortError')
          document.body.dataset.shared = payload.url
        } : undefined })
      Object.defineProperty(navigator, 'clipboard', { value: {
        writeText: async (text: string) => {
          if (mode === 'denied') throw new Error('Denied')
          document.body.dataset.copied = text
        },
      } })
    }, mode)
    await page.goto('/?tracking=ignore')
    await page.locator('.skip').click()
    const closing = page.locator('.closing')
    await closing.scrollIntoViewIfNeeded()
    await expect(closing.getByRole('heading')).toHaveText(event.messages.closing)
    await expect(closing.getByText(event.messages.signature)).toBeVisible()
    const portrait = closing.getByRole('img')
    await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await portrait.evaluate((img: HTMLImageElement) => img.decode())
    const expected = process.env.VITE_SITE_URL ? new URL(process.env.VITE_SITE_URL).href : new URL('/', page.url()).href
    await closing.getByRole('button', { name: 'Share Invitation' }).press('Enter')
    if (mode === 'native') await expect(page.locator('body')).toHaveAttribute('data-shared', expected)
    if (mode === 'clipboard') await expect(page.locator('body')).toHaveAttribute('data-copied', expected)
    if (mode === 'denied') await expect(closing.getByLabel('Invitation link')).toHaveValue(expected)
    if (mode === 'cancel') {
      await expect(closing.getByRole('status')).toBeEmpty()
      await expect(page.locator('body')).not.toHaveAttribute('data-copied')
    }
    await closing.getByText('Back to Top').press('Enter')
    await expect(page.getByRole('article')).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
}
