import { test, expect } from './browser'
import { readFile } from 'node:fs/promises'
import ICAL from 'ical.js'
import { portraits } from '../src/config/assets'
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
    expect(image).toBe(new URL((process.env.VITE_PREVIEW_IMAGE || portraits[0].src).replace('.webp', '.jpg'), site).href)
  }
  const path = new URL(image!, baseURL).pathname
  expect(portraits.map(photo => photo.src)).toContain(path.replace('.jpg', '.webp'))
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

for (const guest of ['', 'Enaya & Díaz Family']) {
  for (const mode of ['native', 'cancel', 'clipboard', 'denied']) {
    test('closing keyboard navigation and sharing — ' + mode + (guest ? ' personalized' : ''), async ({ page }) => {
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
      await page.goto('/?tracking=ignore' + (guest ? '&guest=++' + encodeURIComponent(guest) + '&guest=ignore' : ''))
      await page.locator('.skip').click()
      const closing = page.locator('.closing')
      await closing.scrollIntoViewIfNeeded()
      await expect(closing.getByRole('heading')).toHaveText(event.messages.closing)
      await expect(closing.getByText(event.messages.signature)).toBeVisible()
      const portrait = closing.getByRole('img')
      await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      await portrait.evaluate((img: HTMLImageElement) => img.decode())
      const link = new URL(process.env.VITE_SITE_URL || '/', page.url())
      if (guest) link.searchParams.set('guest', guest)
      const expected = link.href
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
}

test('closing motion pauses offscreen and responds to reduced motion', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  const closing = page.locator('.closing')
  const portrait = closing.locator('.portrait')
  await closing.evaluate(el => el.scrollIntoView())
  await expect(portrait).toHaveCSS('animation-name', 'farewell-float')
  await expect(portrait).toHaveCSS('animation-play-state', 'running')
  await expect(closing.locator('.magic-sparkles').first()).toHaveCSS('animation-name', 'twinkle')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(portrait).toHaveCSS('animation-play-state', 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await closing.evaluate(el => el.scrollIntoView())
  await expect(portrait).toHaveCSS('animation-name', 'none')
  await expect(closing.locator('.signature')).toHaveCSS('opacity', '1')
  await expect(closing.getByRole('button').first()).toHaveCSS('transition-duration', '0s')
})

test('keyboard sharing keeps one request active and recovers from a rejected native sheet', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: () => {
      document.body.dataset.requests = String(Number(document.body.dataset.requests || 0) + 1)
      return new Promise((_, reject) => {
        window.addEventListener('reject-share', () => reject(new Error('Unavailable')), { once: true })
      })
    } })
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async () => { throw new Error('Denied') },
    } })
  })
  await page.goto('/')
  await page.locator('.skip').click()
  const closing = page.locator('.closing')
  const share = closing.getByRole('button', { name: 'Share Invitation' })
  await closing.evaluate(el => el.scrollIntoView())
  await share.press('Enter')
  await expect(share).toHaveAttribute('aria-busy', 'true')
  await expect(share).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('body')).toHaveAttribute('data-requests', '1')
  await page.evaluate(() => window.dispatchEvent(new Event('reject-share')))
  await expect(share).toBeEnabled()
  const link = closing.getByLabel('Invitation link')
  await link.click()
  await expect.poll(() => link.evaluate((input: HTMLInputElement) =>
    input.selectionStart === 0 && input.selectionEnd === input.value.length)).toBe(true)
  await closing.getByRole('button', { name: 'Back to Top' }).click()
  await expect(page.getByRole('article')).toBeFocused()
})

test.describe('closing touch controls', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 568 } })

  test('both actions remain clear of audio buttons at the end of the page', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: async () => {
        document.body.dataset.tapped = 'true'
      } })
    })
    await page.goto('/')
    await page.locator('.skip').tap()
    const closing = page.locator('.closing')
    await closing.evaluate(el => el.scrollIntoView())
    await closing.getByRole('button', { name: 'Share Invitation' }).tap()
    await expect(page.locator('body')).toHaveAttribute('data-tapped', 'true')
    for (const width of [320, 360, 390, 568, 768, 1280]) {
      await page.setViewportSize({ width, height: width === 568 ? 320 : 740 })
      expect(await closing.evaluate(el => {
        window.scrollTo(0, document.body.scrollHeight)
        const audio = document.querySelectorAll('.voice-controls, .music-control')
        const limit = Math.min(...Array.from(audio, item => item.getBoundingClientRect().top))
        return Array.from(el.querySelectorAll(':scope > button')).every(button => {
          const box = button.getBoundingClientRect()
          return box.top >= 0 && box.bottom <= limit && box.height >= 44
        })
      }), width + 'px').toBe(true)
    }
    await closing.getByRole('button', { name: 'Back to Top' }).tap()
    await expect(page.getByRole('article')).toBeFocused()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
})
