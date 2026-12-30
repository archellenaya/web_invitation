import { expect, test } from './browser'

const destinations = ['welcome', 'invitation', 'countdown', 'event-details', 'gallery', 'rsvp', 'closing']

test('the rail starts after entry and follows real scroll distance in either direction', async ({ page }) => {
  await page.goto('/?guest=Enaya')
  await expect(page.locator('.open')).toBeVisible()
  await expect(page.locator('.candy-rail')).toHaveCount(0)
  await page.locator('.open').click()
  await expect(page.locator('.opening')).toHaveCount(1)
  await expect(page.locator('.candy-rail')).toHaveCount(0)
  const meter = page.getByRole('progressbar', { name: 'Invitation progress' })
  await expect(meter).toHaveAttribute('aria-valuenow', '0')
  await expect(page.locator('.section-links a')).toHaveCount(7)
  await expect(page.locator('.progress-sparkles')).toHaveCSS('animation-play-state', 'running')
  for (const value of [50, 100, 25, 0]) {
    await page.evaluate(percent => {
      const root = document.documentElement
      window.scrollTo(0, (root.scrollHeight - root.clientHeight) * percent / 100)
    }, value)
    await expect(meter).toHaveAttribute('aria-valuenow', String(value))
    await expect.poll(() => meter.evaluate(node => {
      const track = node.getBoundingClientRect()
      const icon = node.querySelector('img')!.getBoundingClientRect()
      return Math.round((icon.top + icon.height / 2 - track.top) / track.height * 100)
    })).toBe(value)
  }
  await page.locator('.section-links a[href="#event-details"]').press('Enter')
  await expect(page.locator('#event-details')).toBeFocused()
  await expect(page.locator('.section-links [aria-current]')).toHaveAttribute('href', '#event-details')
  await expect(page).toHaveURL(/\?guest=Enaya$/)
})

test('late sections update destinations and the progress denominator', async ({ page }) => {
  let release!: () => void
  const pending = new Promise<void>(resolve => { release = resolve })
  await page.route('**/GuestExtras-*.js', async route => { await pending; await route.continue() })
  await page.goto('/')
  await page.locator('.skip').click()
  const links = page.locator('.section-links a')
  const meter = page.locator('.scroll-meter')
  await expect(links).toHaveCount(4)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(meter).toHaveAttribute('aria-valuenow', '100')
  release()
  await expect(links).toHaveCount(7)
  await expect(meter).not.toHaveAttribute('aria-valuenow', '100')
  await expect.poll(() => meter.evaluate(el => {
    const root = document.documentElement
    return Number(el.getAttribute('aria-valuenow')) === Math.round(scrollY / (root.scrollHeight - root.clientHeight) * 100)
  })).toBe(true)
})

test('compact section links support touch, focus, rotation and modal isolation', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', viewport: { width: 320, height: 568 } })
  try {
    await page.route('https://www.google.com/maps/**', route => route.abort())
    await page.goto(baseURL!)
    await page.locator('.skip').tap()
    const toggle = page.locator('.section-toggle')
    const nav = page.getByRole('navigation', { name: 'Invitation sections' })
    await expect(page.locator('.section-links a')).toHaveCount(7)
    await expect(page.locator('.progress-sparkles')).toHaveCSS('animation-name', 'none')
    await toggle.press('Enter')
    await expect(nav).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(nav.getByRole('link', { name: 'Welcome' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await expect(nav).toBeHidden()
    for (const id of destinations) {
      await toggle.tap()
      await nav.locator('a[href="#' + id + '"]').tap()
      await expect(nav).toBeHidden()
      await expect(page.locator('#' + id)).toBeFocused()
      await expect(page.locator('#' + id)).toBeInViewport()
      await expect(page.locator('.section-links [aria-current]')).toHaveAttribute('href', '#' + id)
    }
    for (const [width, height] of [[390, 844], [568, 320], [768, 1024]]) {
      await page.setViewportSize({ width, height })
      await toggle.tap()
      await expect(nav).toBeInViewport({ ratio: 1 })
      expect(await page.evaluate(() => {
        const bottom = document.querySelector('.candy-rail')!.getBoundingClientRect().bottom
        return Array.from(document.querySelectorAll('.music-control,.voice-controls')).every(el =>
          el.getBoundingClientRect().top > bottom)
      })).toBe(true)
      await page.keyboard.press('Escape')
    }
    await toggle.tap()
    await nav.getByRole('link', { name: 'Gallery' }).tap()
    await page.locator('.photo-frame').tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('.candy-rail')).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeVisible()
    await expect(page.locator('.photo-frame')).toBeFocused()
  } finally {
    await page.close()
  }
})

for (const [progress, navigation] of [[false, true], [true, false], [false, false]]) {
  test('independent settings for progress ' + progress + ' and navigation ' + navigation, async ({ page }) => {
    await page.route('**/src/config/interaction.ts*', async route => {
      const response = await route.fetch()
      const body = (await response.text())
        .replace(/enableScrollProgress:\s*true/, 'enableScrollProgress: ' + progress)
        .replace(/enableSectionNavigation:\s*true/, 'enableSectionNavigation: ' + navigation)
      await route.fulfill({ response, body })
    })
    await page.route('**/src/config/event.ts*', async route => {
      const response = await route.fetch()
      await route.fulfill({ response, body: (await response.text()).replace(/gallery:\s*true/, 'gallery: false') })
    })
    await page.goto('http://127.0.0.1:5174/')
    await page.locator('.skip').click()
    await expect(page.locator('#closing')).toBeAttached()
    await expect(page.locator('.scroll-meter')).toHaveCount(progress ? 1 : 0)
    await expect(page.locator('.section-links a')).toHaveCount(navigation ? 6 : 0)
    await expect(page.locator('.section-links a[href="#gallery"]')).toHaveCount(0)
    await expect(page.locator('.candy-rail')).toHaveCount(progress || navigation ? 1 : 0)
  })
}
