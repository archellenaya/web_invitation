import { expect, test } from './browser'
import { interaction } from '../src/config/interaction'

test('a shared preloaded pop follows the burst, rate limit and independent mute', async ({ page }) => {
  await page.addInitScript(() => {
    const decode = AudioContext.prototype.decodeAudioData
    AudioContext.prototype.decodeAudioData = async function (data) {
      const buffer = await decode.call(this, data)
      document.body.dataset.decoded = 'true'
      return buffer
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when, offset) {
      document.body.dataset.pops = String(Number(document.body.dataset.pops || 0) + 1)
      document.body.dataset.offset = String(offset)
      start.call(this, when, offset)
    }
    const gain = AudioContext.prototype.createGain
    AudioContext.prototype.createGain = function () {
      const node = gain.call(this)
      queueMicrotask(() => { document.body.dataset.gain = String(node.gain.value) })
      return node
    }
  })
  await page.goto('/')
  const body = page.locator('body')
  await expect(body).toHaveAttribute('data-decoded', 'true')
  await expect(body).not.toHaveAttribute('data-pops')
  expect(Number(await body.getAttribute('data-gain'))).toBeCloseTo(.3)
  const cane = page.getByRole('button', { name: 'Pop candy cane' })
  await cane.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.candy-burst i')).toHaveCount(interaction.particleCount)
  await expect(body).toHaveAttribute('data-pops', '1')
  await expect(body).toHaveAttribute('data-offset', '0.145')
  await expect(page.locator('audio')).toHaveJSProperty('paused', true)
  await expect(page.locator('.candy-burst')).toHaveCount(0)
  await cane.evaluate(el => {
    for (let i = 0; i < 20; i++) (el as HTMLButtonElement).click()
  })
  await expect(body).toHaveAttribute('data-pops', '2')
  await expect(page.locator('.candy-burst')).toHaveCount(1)
  await expect(page.locator('.candy-burst')).toHaveCount(0)
  await expect(page.locator('.mail .candy-cane')).toHaveCSS('animation-play-state', 'running')
  await page.locator('.skip').click()
  await expect(page.getByRole('button', { name: 'Pause music' })).toBeVisible()
  const balloon = page.getByRole('button', { name: 'Pop balloons' }).first()
  await balloon.press('Space')
  await expect(body).toHaveAttribute('data-pops', '3')
  await expect(page.locator('audio')).toHaveJSProperty('paused', false)
  await expect(page.getByRole('button', { name: 'Mute narration' })).toBeVisible()
  const toggle = page.getByRole('button', { name: 'Candy sounds' })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.candy-burst')).toHaveCount(0)
  await balloon.press('Enter')
  await expect(page.locator('.candy-burst')).toHaveCount(1)
  await expect(body).toHaveAttribute('data-pops', '3')
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(body).toHaveAttribute('data-decoded', 'true')
  await cane.press('Enter')
  await expect(body).toHaveAttribute('data-pops', '1')
})

test.describe('touch and reduced motion', () => {
  test.use({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 700 } })
  test('every candy responds even without audio and leaves navigation usable', async ({ page }) => {
    await page.route('**/candy-pop.mp3', route => route.abort())
    await page.goto('/')
    await expect(page.locator('.open')).toBeVisible()
    for (const section of ['.mail', '.wonderland']) {
      if (section === '.wonderland') {
        await page.locator('.skip').tap()
        await page.locator('.closing').waitFor()
      }
      const candies = page.locator(section + ' .candy-hit:visible')
      expect(await candies.count()).toBeGreaterThanOrEqual(section === '.mail' ? 2 : 14)
      for (const button of await candies.all()) {
        await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
        await expect(button).toHaveAccessibleName(/^Pop /)
        const previous = await page.locator('.candy-burst').elementHandles()
        await button.tap({ timeout: 3000 })
        await expect(page.locator('.candy-burst strong')).toBeVisible()
        if (previous.length) expect(await previous[0].evaluate(el => el.isConnected)).toBe(false)
        await expect(page.locator('.candy-burst i')).toHaveCount(0)
      }
    }
    await expect(page.locator('.rsvp input:checked')).toHaveCount(0)
    await page.getByRole('button', { name: 'Back to Top' }).tap()
    await expect(page.getByRole('article')).toBeFocused()
  })
})

test('desktop candy targets remain clickable over scenery and clear on tab hide', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('/')
  await page.locator('.skip').click()
  await page.locator('.closing').waitFor()
  const targets = page.locator('.orbit .candy-hit')
  expect(await targets.count()).toBeGreaterThan(0)
  for (const button of await targets.all()) {
    await button.evaluate(el => el.scrollIntoView({ block: 'center' }))
    const box = (await button.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.locator('.candy-burst')).toHaveCount(1)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(page.locator('.candy-burst')).toHaveCount(0)
    await expect(button.locator('..')).toHaveCSS('animation-play-state', 'paused')
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden')
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(button.locator('..')).toHaveCSS('animation-play-state', 'running')
  }
})
