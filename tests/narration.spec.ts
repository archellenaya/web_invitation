import { expect, test } from './browser'

test.use({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 }, hasTouch: true })

declare global {
  interface Window {
    narration: HTMLMediaElement
    clips: string[]
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.clips = []
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/narration/')) {
        window.narration = this
        window.clips.push(this.src.split('/').pop()!)
      }
      return play.call(this)
    }
  })
})

test('opening, section changes, music fades, replay and independent mute', async ({ page }) => {
  await page.goto('/')
  const clips = () => page.evaluate(() => window.clips)
  const volume = () => page.locator('audio').evaluate((el: HTMLAudioElement) => el.volume)
  test.setTimeout(65000)
  expect(await clips()).toEqual([])
  await page.locator('.open').tap()
  await expect.poll(volume, { timeout: 15000 }).toBeCloseTo(.05, 3)
  expect(await clips()).toEqual(['envelop_opening.mp3'])
  await expect.poll(clips, { timeout: 15000 }).toEqual(['envelop_opening.mp3', 'welcome.mp3'])
  await expect.poll(() => page.evaluate(() => window.narration.currentTime), { timeout: 15000 }).toBeGreaterThan(.5)
  await page.locator('#invitation').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(page.locator('#invitation')).toBeInViewport()
  expect(await clips()).toHaveLength(2)
  await expect.poll(clips, { timeout: 15000 }).toHaveLength(3)
  expect((await clips())[2]).toBe('Invitation.mp3')
  await expect.poll(() => page.evaluate(() => window.narration.currentTime), { timeout: 15000 }).toBeGreaterThan(.5)
  await expect.poll(volume, { timeout: 15000 }).toBeCloseTo(.25, 3)
  await page.locator('.welcome').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.welcome')).toBeInViewport()
  await page.getByLabel('Replay current narration').tap()
  await expect.poll(clips, { timeout: 15000 }).toEqual(['envelop_opening.mp3', 'welcome.mp3', 'Invitation.mp3', 'welcome.mp3'])
  await page.getByLabel('Mute narration', { exact: true }).tap()
  await expect(page.locator('audio')).toHaveJSProperty('paused', false)
  await page.locator('.closing').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.closing')).toBeInViewport()
  await page.getByLabel('Unmute narration').tap()
  await expect.poll(clips, { timeout: 15000 }).toContain('closing.mp3')
})

test('blocked narration retries on tap and missing clips leave RSVP usable', async ({ page }) => {
  await page.route('**/narration/welcome.mp3', route => route.fulfill({ status: 404 }))
  await page.goto('/')
  await page.evaluate(() => {
    const original = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (!this.src.includes('/narration/')) return original.call(this)
      return Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    }
    window.addEventListener('pointerdown', () => { HTMLMediaElement.prototype.play = original }, { once: true })
  })
  await page.locator('.skip').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Tap replay to hear narration')).toBeVisible()
  await page.getByLabel('Replay current narration').tap()
  await expect(page.getByText('Narration unavailable')).toBeVisible()
  await page.locator('.rsvp').evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect.poll(() => page.evaluate(() => window.clips)).toContain('rsvp.mp3')
})
