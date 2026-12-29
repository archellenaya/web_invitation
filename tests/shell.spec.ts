import { test, expect } from '@playwright/test'
import { event } from '../src/config/event'

test('loads the production shell without errors or unconfigured actions', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await page.getByRole("button", { name: "Skip animation" }).click()
  const main = page.getByRole('main')
  await expect(main.getByRole('heading', { name: event.celebrant })).toBeVisible()
  await expect(main.getByText(event.title)).toBeVisible()
  await expect(main).toHaveCSS('display', 'grid')
  await expect(page.locator('a:not([href="#invitation"]):not(.occasion a), iframe:not(.occasion iframe), form')).toHaveCount(0)
  expect(errors).toEqual([])
})

for (const width of [320, 1280]) {
  test('fits the card at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await page.getByRole("button", { name: "Skip animation" }).click()
    await page.waitForLoadState("networkidle")
    const photo = page.locator('#invitation').getByRole('img')
    await photo.scrollIntoViewIfNeeded()
    await expect(photo).toHaveJSProperty('complete', true)
    expect(await photo.evaluate((img: HTMLImageElement) => img.currentSrc))
      .toContain('/384-aria-candyland.webp')
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width)
    expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLImageElement>("img:not(.gallery img):not(.closing img)"))
      .every(image => image.naturalWidth > 0))).toBe(true)
  })
}

test('decodes each supplied portrait and responsive size', async ({ page }) => {
  await page.goto('/')
  for (const path of event.galleryPaths) {
    for (const width of [384, 768, 1097]) {
      const src = width === 1097 ? path : path.replace('/images/', '/images/responsive/' + width + '-')
      expect(await page.evaluate(async url => {
        const image = new Image()
        image.src = url
        await image.decode()
        return [image.naturalWidth, image.naturalHeight]
      }, src)).toEqual([width, Math.round(width * 1200 / 1097)])
    }
  }
})

test('supplied track decodes without starting playback', async ({ page }) => {
  await page.goto('/')
  expect(await page.evaluate(async path => {
    const audio = new Audio(path)
    await new Promise<void>((resolve, reject) => {
      audio.oncanplay = () => resolve()
      audio.onerror = () => reject(new Error('Audio unavailable'))
    })
    return audio.paused && audio.duration > 0
  }, event.musicPath!)).toBe(true)
})

test('shared control styles support visible keyboard focus and touch', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const button = page.getByRole('button', { name: 'Open Invitation' })
  await expect(button).toBeFocused()
  await expect(button).toHaveCSS('outline-style', 'solid')
  await expect(button).toHaveCSS('min-height', '48px')
  await expect(button).toHaveCSS('min-width', '48px')
})
