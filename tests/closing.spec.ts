import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import ICAL from 'ical.js'
import { event } from '../src/config/event'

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
    expect(image).toBe(new URL(process.env.VITE_PREVIEW_IMAGE || event.galleryPaths[0], site).href)
  }
  const path = new URL(image!, baseURL).pathname
  expect(event.galleryPaths).toContain(path)
  for (const asset of [path, '/candy.svg']) {
    expect((await page.request.get(new URL(asset, baseURL).href)).ok()).toBe(true)
  }
  await page.close()
})

test('both calendar downloads import as distinct Manila events', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  const ids = new Set<string>()
  let available = 0
  for (const kind of ['ceremony', 'reception'] as const) {
    const card = page.locator('.occasion').nth(kind === 'ceremony' ? 0 : 1)
    if (!event[kind].name || !event[kind].time) {
      await expect(card.getByRole('link', { name: 'Add to Calendar' })).toHaveCount(0)
      continue
    }
    available++
    const download = page.waitForEvent('download')
    await card.getByRole('link', { name: 'Add to Calendar' }).click()
    const file = await download
    expect(file.suggestedFilename()).toBe('aria-' + kind + '.ics')
    const content = await readFile(await file.path(), 'utf8')
    const item = new ICAL.Event(new ICAL.Component(ICAL.parse(content)).getFirstSubcomponent('vevent')!)
    ids.add(item.uid)
    expect(item.summary).toContain(await card.locator('h2').innerText())
    expect(item.location).toContain(event[kind].name)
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
    await closing.locator('img').evaluate((img: HTMLImageElement) => img.decode())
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
