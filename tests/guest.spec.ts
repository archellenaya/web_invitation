import { expect, test } from './browser'
import { interaction } from '../src/config/interaction'
import { event } from '../src/config/event'

test('personalized greetings stagger once and keep user text out of markup and metadata', async ({ page }) => {
  const guest = 'Zoë & 李 <img src=x>'
  await page.goto('/?guest=' + encodeURIComponent(guest))
  const greeting = page.locator('.guest-greeting')
  await expect(greeting).toHaveText('Dear ' + guest + ', a sweet invitation awaits you!')
  await expect(greeting.locator('img')).toHaveCount(0)
  await expect(greeting.locator('span').last()).toHaveCSS('animation-delay', '0.14s')
  await page.locator('.open').click()
  await expect(greeting).toHaveText('Hello, ' + guest + '! ' + event.messages.welcome)
  await expect(page.locator('#celebrant')).toHaveAccessibleName(event.celebrant)
  await expect(page.locator('.closing')).toBeAttached()
  await expect(page.locator('meta[content*="Zoë"], a[href*="Zo"], iframe[src*="Zo"]')).toHaveCount(0)
})

test('blank guest keeps both default messages', async ({ page }) => {
  await page.goto('/?guest=+++')
  await expect(page.locator('.scene header p')).toHaveText(event.messages.envelope)
  await page.locator('.skip').click()
  await expect(page.locator('.welcome header p').first()).toHaveText(event.messages.welcome)
})

test('long names fit small screens and respect reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/?guest=' + 'W'.repeat(200))
  for (const section of ['.scene', '.welcome']) {
    const greeting = page.locator(section + ' .guest-greeting')
    await expect(greeting.locator('bdi')).toHaveText('W'.repeat(interaction.maximumGuestNameLength))
    await expect(greeting.locator('span').first()).toHaveCSS('animation-name', 'none')
    for (const [width, height] of [[320, 568], [568, 320], [360, 740], [390, 844], [768, 1024], [1280, 900]]) {
      await page.setViewportSize({ width, height })
      expect(await greeting.evaluate(el => {
        const box = el.getBoundingClientRect()
        return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth
          && document.body.scrollWidth <= innerWidth
      })).toBe(true)
    }
    if (section === '.scene') await page.locator('.skip').click()
  }
})
