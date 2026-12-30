import { expect, test } from './browser'
import { galleryImages } from '../src/config/gallery'

const total = galleryImages.length

for (const mobile of [false, true]) {
  test.describe(mobile ? 'phone' : 'desktop', () => {
    test.use({ viewport: mobile ? { width: 360, height: 740 } : { width: 1280, height: 900 },
      hasTouch: mobile, reducedMotion: 'reduce' })

    test('music waits for entry, pauses, resumes and loops', async ({ page }) => {
      await page.goto('/')
      const audio = page.locator('audio')
      await expect(audio).toHaveJSProperty('paused', true)
      await expect(audio).toHaveJSProperty('currentTime', 0)
      if (mobile) await page.locator('.open').tap()
      else await page.locator('.skip').click()
      const pause = page.getByRole('button', { name: 'Pause music' })
      await expect(pause).toBeVisible()
      await expect(audio).toHaveJSProperty('loop', true)
      await page.getByLabel('Mute narration', { exact: true }).click()
      await expect.poll(() => audio.evaluate((track: HTMLAudioElement) => track.volume)).toBeCloseTo(0.25, 4)
      await pause.click()
      await expect(audio).toHaveJSProperty('paused', true)
      await page.getByRole('button', { name: 'Play music' }).click()
      await expect(pause).toBeVisible()
      await audio.evaluate((a: HTMLAudioElement) => { a.currentTime = a.duration - 0.3 })
      await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.currentTime)).toBeLessThan(3)
      await expect(audio).toHaveJSProperty('paused', false)
    })

    test('manual gallery wraps, enlarges and restores focus', async ({ page, browserName }) => {
      await page.goto('/')
      await page.locator('.skip').click()
      const gallery = page.getByRole('region', { name: 'Our Little Sweetheart' })
      const opener = gallery.getByRole('button', { name: /Enlarge photo/ })
      await gallery.scrollIntoViewIfNeeded()
      await expect(opener.locator('img')).toHaveAttribute('loading', 'lazy')
      await gallery.getByLabel('Previous photo').click()
      await expect(gallery.getByText(`${total} of ${total}`)).toBeVisible()
      await gallery.getByLabel('Next photo').click()
      if (mobile && browserName === 'chromium') {
        const cdp = await page.context().newCDPSession(page)
        const box = (await opener.boundingBox())!
        for (const [type, fraction] of [['touchStart', .8], ['touchMove', .2], ['touchEnd', 0]] as const) {
          await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: fraction ?
            [{ x: box.x + box.width * fraction, y: box.y + box.height / 2 }] : [] })
        }
        await expect(page.getByRole('dialog')).toHaveCount(0)
      } else await opener.press('ArrowRight')
      await expect(gallery.getByText(`2 of ${total}`)).toBeVisible()
      await opener.click()
      const modal = page.getByRole('dialog')
      await expect(modal.getByLabel('Close photo')).toBeFocused()
      await page.keyboard.press('ArrowLeft')
      await expect(modal.getByText(`1 of ${total}`)).toBeVisible()
      for (let i = 0; i < total; i++) {
        await expect(modal.getByText(`${i + 1} of ${total}`)).toBeVisible()
        await modal.getByRole('img').evaluate((img: HTMLImageElement) => img.decode())
        await modal.getByLabel('Next photo').click()
      }
      await page.keyboard.press('Escape')
      await expect(gallery.locator('dialog .photo-nav')).toHaveCount(0)
      await expect(opener).toBeFocused()
      await expect(gallery.getByText(`1 of ${total}`)).toBeVisible()
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', mobile ? 360 : 1280)
    })
  })
}

test('blocked audio permits a manual retry', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      HTMLMediaElement.prototype.play = original
      return Promise.reject(new DOMException('Blocked', 'NotAllowedError'))
    }
  })
  await page.goto('/')
  await page.locator('.skip').click()
  await expect(page.getByRole('article')).toBeVisible()
  await page.getByLabel('Play music').click()
  await expect(page.getByLabel('Pause music')).toBeVisible()
})

test('missing track leaves the invitation usable', async ({ page }) => {
  await page.route('**/background-music.mp3', route => route.fulfill({ status: 404 }))
  await page.goto('/')
  await page.locator('.skip').click()
  await expect(page.getByLabel('Music unavailable')).toBeDisabled()
  await expect(page.getByRole('article')).toBeVisible()
})
