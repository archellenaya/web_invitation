import { expect, test } from './browser'

test.use({ reducedMotion: 'reduce', viewport: { width: 320, height: 568 } })

for (const blocked of [false, true]) {
  test(blocked ? 'font failures preserve readable layouts' : 'local fonts apply to invitation roles', async ({ page }) => {
    if (blocked) await page.route('**/*.woff2', route => route.abort())
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.scene h1')).toHaveCSS('font-family', /Berkshire Swash/)
    await page.locator('.skip').click()
    await expect(page.locator('.closing')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    const faces = await page.evaluate(() => Array.from(document.fonts, face => ({
      family: face.family.replace(/["']/g, ''), status: face.status,
    })))
    for (const family of ['Berkshire Swash', 'Fredoka', 'Nunito']) {
      expect(faces).toContainEqual({ family, status: blocked ? 'error' : 'loaded' })
    }
    await expect(page.locator('.occasion h2').first()).toHaveCSS('font-family', /Fredoka/)
    await expect(page.locator('.occasion dd').first()).toHaveCSS('font-family', /Nunito/)
    await expect(page.locator('.closing button').first()).toHaveCSS('font-family', /Nunito/)
    for (const [width, height] of [[320, 568], [568, 320], [390, 844], [768, 1024], [1280, 900]]) {
      await page.setViewportSize({ width, height })
      const title = page.locator('.welcome h1')
      expect(await title.evaluate(el => el.clientHeight / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    }
  })
}
