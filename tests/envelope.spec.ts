import { expect, test } from '@playwright/test'
import { event } from '../src/config/event'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(event.messages.envelope)).toBeVisible()
  await expect(page.getByRole('article')).toHaveCount(0)
})

test('keyboard opening starts audio on activation and transfers focus', async ({ page }) => {
  await expect(page.locator('audio')).toHaveJSProperty('paused', true)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.locator('.open')).toHaveAttribute('aria-disabled', 'true')
  const sequence = await page.locator('.scene').evaluate(node =>
    node.getAnimations({ subtree: true }).map(a => (a as CSSAnimation).animationName))
  expect(sequence).toEqual(expect.arrayContaining(['unwrap', 'unfold', 'rise', 'scatter']))
  await expect(page.getByRole('article')).toBeFocused()
  await expect(page.getByText(event.messages.welcome)).toBeVisible()
  await expect(page.locator('audio')).toHaveJSProperty('paused', false)
})

test('reduced motion enters immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.open').click()
  await expect(page.getByRole('article')).toBeFocused({ timeout: 800 })
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
})

test('animation cancellation cannot trap guests', async ({ page }) => {
  await page.locator('.open').click()
  await page.evaluate(() => document.getAnimations().forEach(a => a.cancel()))
  await expect(page.getByRole('article')).toBeFocused({ timeout: 800 })
})

test('missing CSS animations enter immediately', async ({ page }) => {
  await page.addStyleTag({ content: '* { animation: none !important }' })
  await page.locator('.open').click()
  await expect(page.getByRole('article')).toBeFocused({ timeout: 800 })
})

test.describe('touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 380 } })
  test('repeated taps and mid-animation skip restore the top', async ({ page }) => {
    const open = page.getByRole('button', { name: 'Open Invitation' })
    await open.tap()
    await open.tap({ force: true })
    await expect(page.locator('.opening')).toHaveCount(1)
    await page.locator('.skip').tap()
    await expect(page.getByRole('article')).toBeFocused({ timeout: 800 })
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await page.evaluate(() => window.scrollTo(0, 100))
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  })
})
