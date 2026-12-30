import { expect, test } from './browser'

for (const [width, height] of [[360, 740], [844, 390], [1280, 900]]) {
  test('welcome and invitation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    if (width === 844) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Skip animation' }).click()
    const hero = page.getByRole('region', { name: 'Aria Issabelle' })
    await expect(hero.locator('header')).toHaveText(
      "Welcome to Aria's Sweet Wonderland!Aria Issabelle1st Birthday & DedicationJanuary 23, 2027",
    )
    const photo = hero.getByRole('img')
    expect(await photo.evaluate(image => {
      const box = image.getBoundingClientRect()
      return box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth
    })).toBe(true)
    await expect(photo).toHaveCSS('opacity', '1')
    await photo.evaluate((image: HTMLImageElement) => image.decode())
    await expect(page.getByRole('link', { name: 'Read the invitation' })).toBeInViewport()
    await page.getByRole('link', { name: 'Read the invitation' }).click()
    const message = page.getByRole('region', { name: 'Invitation message' })
    await expect(message).toBeFocused()
    await expect(message).toBeInViewport()
    await expect(message).toHaveCSS('opacity', '1')
    await expect(message.locator('p')).toHaveText([
      'A little sprinkle of sweetness, a whole lot of love, and a year full of blessings!',
      'Join us as we celebrate our little sweetheart, Aria Issabelle, on her first birthday and dedication.',
      'Your presence will make this special day even sweeter!',
    ])
    if (width === 844) expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  })
}
