import { expect, test } from './browser'
import { portraits } from '../src/config/assets'

const total = portraits.length

test('the card, thumbnails and lightbox share one position through rapid changes', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  const gallery = page.locator('.gallery')
  const card = gallery.locator('.photo-frame')
  const thumbs = gallery.locator('.thumbnails button')
  await expect(thumbs).toHaveCount(total)
  await gallery.evaluate(el => el.scrollIntoView({ block: 'center' }))
  for (const [index, image] of (await thumbs.locator('img').all()).entries()) {
    const photo = portraits[index]
    await expect(image).toHaveAttribute('src', photo.srcSet ? /responsive\/384-/ : photo.src)
    await expect(image).toHaveAttribute('loading', 'lazy')
  }
  await thumbs.nth(3).click()
  await expect(card.locator('img')).toHaveAttribute('alt', /pink knitted hat/)
  await expect(card.locator('img')).toHaveCSS('animation-name', 'album-slide')
  await expect(thumbs.nth(3)).toHaveAttribute('aria-current', 'true')
  await expect(gallery.locator('.candy-pages i').nth(3)).toHaveClass('current')
  await card.focus()
  for (let i = 0; i < total + 2; i++) await page.keyboard.press('ArrowLeft')
  await expect(thumbs.nth(1)).toHaveAttribute('aria-current', 'true')
  await expect(gallery).toHaveCSS('--direction', '-1')
  await card.press('Enter')
  const dialog = gallery.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog).toHaveCSS('animation-name', 'album-open')
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('img')).toHaveAttribute('alt', /cupcake/)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(card).toBeFocused()
  await expect(thumbs.nth(2)).toHaveAttribute('aria-current', 'true')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await card.click()
  await expect(dialog).toHaveCSS('animation-name', 'none')
  await expect(dialog.locator('img')).toHaveCSS('animation-name', 'none')
  await dialog.getByLabel('Close photo').click()
  await expect(card).toBeFocused()
})

test('vertical and cancelled gestures preserve the photo, horizontal swipes wrap', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto('/')
  await page.locator('.skip').click()
  const card = page.locator('.photo-frame')
  await card.scrollIntoViewIfNeeded()
  await expect(card).toHaveCSS('touch-action', /pan-y/)
  async function gesture(dx: number, dy: number, cancel = false) {
    await card.evaluate((el, { dx, dy, cancel }) => {
      const start = { clientX: 100, clientY: 100 }
      const end = { clientX: 100 + dx, clientY: 100 + dy }
      el.dispatchEvent(Object.assign(new Event('touchstart', { bubbles: true }), { touches: [start] }))
      el.dispatchEvent(Object.assign(new Event(cancel ? 'touchcancel' : 'touchend', { bubbles: true }),
        { changedTouches: [end] }))
    }, { dx, dy, cancel })
  }
  await gesture(60, 130)
  await gesture(90, 0, true)
  await gesture(-20, 0)
  await expect(page.getByText(`1 of ${total}`)).toBeVisible()
  await gesture(90, 5)
  await expect(page.getByText(`${total} of ${total}`)).toBeVisible()
  await gesture(-100, 5)
  await expect(page.getByText(`1 of ${total}`)).toBeVisible()
  await page.setViewportSize({ width: 568, height: 320 })
  await card.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img')).toHaveCSS('object-fit', 'contain')
  await expect(dialog.getByLabel('Close photo')).toBeInViewport({ ratio: 1 })
  await expect(dialog.getByLabel('Next photo')).toBeInViewport({ ratio: 1 })
})

test('album navigation stays clear of fixed audio controls across rotations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.locator('.skip').click()
  const gallery = page.locator('.gallery')
  await gallery.scrollIntoViewIfNeeded()
  for (const width of [320, 360, 390, 440, 441, 568, 768, 1280]) {
    await page.setViewportSize({ width, height: width === 568 ? 320 : 800 })
    const clear = await gallery.evaluate(node => {
      const audio = document.querySelectorAll('.voice-controls, .music-control')
      const limit = Math.min(...Array.from(audio, el => el.getBoundingClientRect().left))
      const controls = node.querySelectorAll('.thumbnails button, :scope > .photo-nav button')
      return Array.from(controls).every(control => {
        const bounds = control.getBoundingClientRect()
        return bounds.width >= 44 && bounds.left >= 0 && bounds.right < limit
      })
    })
    expect(clear, width + 'px').toBe(true)
  }
})
