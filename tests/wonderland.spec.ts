import { expect, test } from './browser'

for (const [width, height] of [[360, 740], [844, 390], [1280, 900]]) {
  test('welcome and invitation at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    if (width === 844) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.getByRole('button', { name: 'Skip animation' }).click()
    const hero = page.getByRole('region', { name: 'Aria Issabelle' })
    await expect(hero.locator('header')).toHaveText(
      "Welcome to Aria's Sweet Candyland!Aria Issabelle1st Birthday & DedicationJanuary 23, 2027",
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

test('hero layers respond to scrolling and live motion preferences', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await page.locator('.skip').click()
  const hero = page.locator('.welcome')
  await expect(hero.getByRole('heading', { name: 'Aria Issabelle', exact: true })).toHaveCount(1)
  await expect(hero.locator('h1 span')).toHaveText(['Aria', 'Issabelle'])
  await expect(hero.locator('.rainbow')).toHaveCSS('animation-name', 'rainbow-in, shimmer')
  await expect(hero.locator('.read-on')).toBeInViewport({ ratio: 1 })
  const layers = hero.locator('[data-depth]')
  await page.evaluate(() => window.scrollTo(0, 140))
  await expect.poll(() => layers.evaluateAll(nodes => nodes.map(node => {
    const matrix = new DOMMatrix(getComputedStyle(node).transform)
    return Math.sign(matrix.m42)
  }))).toEqual([1, 1, -1])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(hero.locator('.rainbow')).toHaveCSS('animation-name', 'none')
  await expect.poll(() => layers.evaluateAll(nodes =>
    nodes.every(node => getComputedStyle(node).transform === 'none'))).toBe(true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('.closing').evaluate(el => el.scrollIntoView())
  await expect(hero.locator('.balloons').first()).toHaveCSS('animation-play-state', 'paused')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(hero.locator('.balloons').first()).toHaveCSS('animation-play-state', 'running')
})

test('Candyland scenery and floating decorations follow the story', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.storybook')).toHaveCount(1)
  expect(await page.locator('.storybook').evaluate(el =>
    getComputedStyle(el, '::before').backgroundImage)).toContain('candyland-background.webp')
  await page.locator('.skip').click()
  for (const name of ['candy-hills', 'balloons', 'cotton-candy-cloud']) {
    await expect(page.locator('.sky [data-depth] img[src$="/' + name + '.webp"]').first()).toHaveAttribute('src', '/images/decorations/' + name + '.webp')
  }
  expect(await page.locator('.gallery h2').evaluate(el =>
    getComputedStyle(el, '::before').backgroundImage)).toContain('ribbon-banner')
  const path = page.locator('.candy-trail').first()
  await path.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(path.locator('img').first()).toHaveAttribute('src', /candy-path.webp/)
  await expect(path.locator('.wrapped-candy')).toHaveCSS('animation-play-state', 'running')
  await expect(path.locator('.magic-sparkles')).toHaveCSS('animation-name', 'twinkle')
  await page.locator('.closing').evaluate(el => el.scrollIntoView())
  const hearts = page.locator('.farewell .heart-candy')
  await expect(hearts).toHaveCount(2)
  await expect(hearts.first()).toHaveCSS('animation-play-state', 'running')
  await expect(path.locator('.wrapped-candy')).toHaveCSS('animation-play-state', 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(hearts.first()).toHaveCSS('animation-name', 'none')
})
