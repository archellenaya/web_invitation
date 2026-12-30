import { expect, test } from './browser'
import { interaction } from '../src/config/interaction'

function gate() {
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  return { pending, release }
}

test('tracks settled opening tasks, suspends motion and keeps the envelope inaccessible until ready', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const castle = gate()
  const balloons = gate()
  const requests: string[] = []
  page.on('request', request => requests.push(new URL(request.url()).pathname))
  await page.route('**/candy-castle.webp', async route => { await castle.pending; await route.abort() })
  await page.route('**/balloons.webp', async route => { await balloons.pending; await route.continue() })
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      document.body.dataset.played = 'true'
      return play.call(this)
    }
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const progress = page.getByRole('progressbar', { name: /Preparing/ })
  await expect(progress).toHaveAccessibleName('Preparing a little sweetness for you...')
  const total = Number(await progress.getAttribute('aria-valuemax'))
  expect(total).toBeGreaterThan(2)
  await expect(progress).toHaveAttribute('aria-valuenow', String(total - 2))
  await expect(page.getByRole('button')).toHaveCount(0)
  const lollipop = page.locator('.loading-lollipop')
  await expect(lollipop).toHaveCSS('animation-play-state', 'running')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(lollipop).toHaveCSS('animation-play-state', 'paused')
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(lollipop).toHaveCSS('animation-play-state', 'running')
  castle.release()
  await expect(progress).toHaveAttribute('aria-valuenow', String(total - 1))
  balloons.release()
  await expect(page.locator('.open')).toBeVisible()
  await expect(progress).toHaveCount(0)
  await expect(page.locator('body')).not.toHaveAttribute('data-played')
  expect(requests).toContain('/audio/narration/envelop_opening.mp3')
  expect(requests.filter(path => path.endsWith('aria-sitting.webp'))).toHaveLength(1)
  expect(requests.some(path => /gallery\/|GuestExtras|\/maps|welcome\.mp3|background-music\.mp3/.test(path))).toBe(false)
  await page.keyboard.press('Tab')
  await expect(page.locator('.open')).toBeFocused()
})

test('a stalled task times out without blocking skip or remounting the loader', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install({ time: new Date('2027-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2027-01-01T00:01:00Z'))
  const stalled = gate()
  await page.route('**/candy-castle.webp', async route => { await stalled.pending; await route.continue() })
  await page.goto('/?guest=Enaya', { waitUntil: 'domcontentloaded' })
  const progress = page.getByRole('progressbar', { name: /Preparing/ })
  await expect(progress).toBeVisible()
  await expect(page.locator('.loading-lollipop')).toHaveCSS('animation-name', 'none')
  await page.clock.fastForward(interaction.loadingTimeout - 1)
  await expect(progress).toBeVisible()
  expect(Number(await progress.getAttribute('aria-valuenow'))).toBeLessThan(Number(await progress.getAttribute('aria-valuemax')))
  await page.clock.fastForward(1)
  await expect(page.locator('.scene')).toContainText('Dear Enaya')
  await page.locator('.skip').click()
  stalled.release()
  await page.locator('.candy-castle').evaluate((el: HTMLImageElement) => el.decode())
  await expect(page.locator('article')).toBeFocused()
  await expect(progress).toHaveCount(0)
})

test('failed artwork, fonts and audio still allow opening and reloading', async ({ page }) => {
  await page.route('**/lollipop.webp', route => route.abort())
  await page.route('**/*.woff2', route => route.abort())
  await page.route('**/envelop_opening.mp3', route => route.abort())
  await page.goto('/')
  await expect(page.locator('.open')).toBeVisible()
  await page.reload()
  await page.locator('.skip').click()
  await expect(page.locator('.welcome')).toBeVisible()
})

test('disabled loading skips the screen and preloading', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  await page.route('**/src/config/interaction.ts*', async route => {
    const response = await route.fetch()
    const body = (await response.text()).replace(/enableLoadingScreen:\s*true/, 'enableLoadingScreen: false')
    await route.fulfill({ response, body })
  })
  await page.goto('http://127.0.0.1:5174/')
  await expect(page.locator('.open')).toBeVisible()
  expect(requests.some(path => /candy-castle|envelop_opening|aria-sitting/.test(path))).toBe(false)
  await expect(page.getByRole('progressbar', { name: /Preparing/ })).toHaveCount(0)
})
