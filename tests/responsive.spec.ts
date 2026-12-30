import { expect, test } from './browser'
import { sharedVenue } from '../src/config/event'

test.use({ reducedMotion: 'reduce', hasTouch: true })

test('controls and text fit phones, tablets and desktops after rotation', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T00:00:00Z'))
  await page.goto('/')
  await page.locator('.open').tap()
  await expect(page.locator('.closing')).toBeVisible()
  for (const [width, height] of [[320, 568], [568, 320], [390, 844], [768, 1024], [1024, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height })
    const issues = await page.evaluate(() => {
      const problems: string[] = []
      const countdown = document.querySelector('.countdown')
      const controls = document.querySelector('.voice-controls')
      if (innerHeight === 320 && countdown && controls) {
        countdown.scrollIntoView({ block: 'center', behavior: 'instant' })
        if (countdown.getBoundingClientRect().bottom > controls.getBoundingClientRect().top)
          problems.push('audio controls cover countdown')
      }
      if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow')
      const targets = 'button, a, label, h1, h2, p, dt, dd, legend'
      for (const item of document.querySelectorAll<HTMLElement>(targets)) {
        const box = item.getBoundingClientRect()
        if (!box.width) continue
        if (box.left < -1 || box.right > innerWidth + 1 || item.scrollWidth > item.clientWidth + 1)
          problems.push('overflow ' + item.outerHTML.slice(0, 80))
        if (item.matches('button, a, label') && Math.min(box.width, box.height) < 44)
          problems.push('small target ' + item.outerHTML.slice(0, 80))
      }
      return problems
    })
    expect(issues, width + 'px').toEqual([])
  }
})

test('slow or failed optional downloads leave event details available', async ({ page }) => {
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route('**/GuestExtras-*.js', async route => {
    await pending
    await route.abort()
  })
  await page.route('**/*.mp3', route => route.abort())
  await page.goto('/')
  await page.locator('.open').tap()
  await expect(page.getByText('Loading invitation details…')).toBeVisible()
  await expect(page.locator('.occasion')).toHaveCount(sharedVenue ? 1 : 2)
  release()
  await expect(page.getByRole('link', { name: 'Reload invitation' })).toBeVisible()
  await expect(page.locator('.occasion')).toHaveCount(sharedVenue ? 1 : 2)
})
