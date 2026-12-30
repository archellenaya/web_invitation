import { expect, test } from './browser'
import { displayTime } from '../src/utils/schedule'
import { mapLinks } from '../src/utils/maps'
import { event, sharedVenue } from '../src/config/event'

test.use({ timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' })

test('production shows only confirmed information', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-21T16:00:00Z'))
  await page.goto('/')
  await page.locator('.skip').click()
  await expect(page.getByRole('timer')).toHaveCount(event.startTime ? 1 : 0)
  if (!event.startTime) await expect(page.getByText('Start time to be announced')).toBeVisible()
  const titles = ['Dedication Ceremony', 'First Birthday Celebration']
  await expect(page.locator('.occasion h2')).toHaveText(sharedVenue ? [titles.join(' & ')] : titles)
  await expect(page.locator('.venue-art img').first()).toHaveAttribute('src', '/images/decorations/chapel.webp')
  await expect(page.locator('.venue-art img').last()).toHaveAttribute('src', '/images/decorations/birthday-cake.webp')
  const places = sharedVenue ? [event.ceremony] : [event.ceremony, event.reception]
  for (const [index, place] of places.entries()) {
    const card = page.locator('.occasion').nth(index)
    const fields = [displayTime(place.time)]
    if (sharedVenue && event.ceremony.time !== event.reception.time) fields.push(displayTime(event.reception.time))
    fields.push(place.name, place.address)
    if (sharedVenue || index === 1) {
      await expect(card.locator('.dress-code')).toContainText(event.reception.dressCode || 'To be announced')
    }
    await expect(card.locator('dd')).toHaveText([
      'January 23, 2027', ...fields.map(value => value?.trim() || 'To be announced'),
    ])
    const { directions, embed } = mapLinks(place, event.features.maps)
    if (directions) await expect(card.getByRole('link', { name: 'Get Directions' })).toHaveAttribute('href', directions)
    else await expect(card.getByRole('link', { name: 'Get Directions' })).toHaveCount(0)
    if (embed) await expect(card.locator('iframe')).toHaveAttribute('src', embed)
    else await expect(card.locator('iframe')).toHaveCount(0)
  }
})

test('production respects the configured end at the last gathering start', async ({ page }) => {
  const times = [event.ceremony.time, event.reception.time].filter((t): t is string => !!t)
  const last = times.sort().at(-1) ?? '00:00'
  await page.clock.setFixedTime(new Date(event.date + 'T' + last + ':00+08:00'))
  await page.goto('/')
  await page.locator('.skip').click()
  const finished = event.endTime === last
  await expect(page.getByText(event.messages.eventDay)).toHaveCount(finished ? 0 : 1)
  await expect(page.getByText(event.messages.afterEvent)).toHaveCount(finished ? 1 : 0)
})

test('sample schedule ticks, catches up and keeps both directions available without maps', async ({ page }) => {
  // The isolated Vite server receives sample environment variables from Playwright.
  const blocked: string[] = []
  await page.route('https://www.google.com/**', route => {
    blocked.push(route.request().url())
    return route.abort()
  })
  await page.clock.install({ time: new Date('2027-01-22T15:59:00Z') })
  await page.clock.pauseAt(new Date('2027-01-22T15:59:59Z'))
  await page.goto('http://127.0.0.1:5174/')
  await page.locator('.skip').click()
  await expect(page.locator('.occasion').first().locator('.venue-art img')).toHaveAttribute('src', /chapel.webp/)
  await expect(page.locator('.occasion').last().locator('.venue-art img')).toHaveAttribute('src', /birthday-cake.webp/)
  const digits = page.locator('[role=timer] dd')
  await expect(digits).toHaveText(['00', '10', '00', '01'])
  await page.clock.runFor(1000)
  await expect(page.getByText(event.messages.eventDay)).toBeVisible()
  await expect(digits).toHaveText(['00', '10', '00', '00'])
  await page.clock.setSystemTime(new Date('2027-01-23T01:59:59Z'))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(digits).toHaveText(['00', '00', '00', '01'])
  await page.clock.runFor(1000)
  await expect(digits).toHaveCount(0)
  await expect(page.locator('.countdown')).not.toHaveClass(/celebrating/)
  await page.clock.setSystemTime(new Date('2027-01-23T05:00:00Z'))
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect(page.getByText(event.messages.afterEvent)).toBeVisible()
  await expect(page.locator('.occasion')).toHaveCount(2)
  await expect(page.locator('iframe[loading=lazy]')).toHaveCount(2)
  await page.locator('.occasions').scrollIntoViewIfNeeded()
  await expect.poll(() => blocked.sort()).toEqual([
    'https://www.google.com/maps/embed?pb=!1m1', 'https://www.google.com/maps/embed?pb=!1m2',
  ])
  const links = page.getByRole('link', { name: 'Get Directions' })
  await expect(links.first()).toHaveAttribute('href', 'https://maps.app.goo.gl/testChapel')
  await expect(links.last()).toHaveAttribute('href', /destination=Test%20Hall/)
  await expect(page.getByText('Test chapel')).toBeVisible()
  await expect(page.getByText('11:30 AM')).toBeVisible()
  await expect(page.getByText('Pastel')).toBeVisible()
  await expect(page.locator('.dress-code button')).toHaveCount(0)
})

test('only changing digits roll and zero celebrates once on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.clock.install({ time: new Date('2027-01-23T01:59:00Z') })
  await page.clock.pauseAt(new Date('2027-01-23T01:59:52Z'))
  await page.goto('http://127.0.0.1:5174/')
  await page.locator('.skip').click()
  const scene = page.locator('.countdown')
  const timer = page.getByRole('timer')
  await scene.scrollIntoViewIfNeeded()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(scene).toHaveAttribute('data-floating', '')
  const widths = () => timer.locator('dd span').evaluateAll(nodes => nodes.map(n => n.clientWidth))
  const before = await widths()
  expect(new Set(before).size).toBe(1)
  expect(await timer.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
  await page.clock.runFor(1000)
  await expect(timer.locator('dd')).toHaveText(['00', '00', '00', '07'])
  expect(await timer.evaluate(node => node.getAnimations({ subtree: true })
    .filter(a => a.id === 'digit-roll').length)).toBe(1)
  expect(await widths()).toEqual(before)
  await page.clock.fastForward(7000)
  await expect(timer).toHaveCount(0)
  await expect(scene).toHaveClass(/celebrating/)
  expect(await scene.locator('.sugar-burst span').first().evaluate(node =>
    getComputedStyle(node, '::before').animationName)).toBe('sugar-pop')
  await page.clock.runFor(1200)
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect(scene).not.toHaveClass(/celebrating/)
  await page.reload()
  await page.locator('.skip').click()
  await expect(scene).toBeVisible()
  await expect(scene).not.toHaveClass(/celebrating/)
})

test.describe('dress code', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 568 } })

  test('swatches show a named preview by touch, keyboard and pointer', async ({ page }) => {
    test.skip(event.reception.dressCode !== 'Pastel Pink, Lavender, Baby Blue, Mint Green, or Peach',
      'This check uses the five configured party colors')
    await page.goto('/')
    await page.locator('.skip').click()
    const panel = page.locator('.dress-code')
    const buttons = panel.getByRole('button')
    const name = panel.getByRole('status')
    await expect(buttons).toHaveCount(5)
    await panel.evaluate(node => node.scrollIntoView({ block: 'center' }))
    const height = await panel.evaluate(el => el.getBoundingClientRect().height)
    await panel.getByRole('button', { name: 'Pastel Pink' }).tap()
    await expect(name).toHaveText('Pastel Pink')
    await buttons.first().focus()
    await page.keyboard.press('Tab')
    await expect(buttons.nth(1)).toBeFocused()
    await page.keyboard.press('Space')
    await expect(name).toHaveText('Lavender')
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'false')
    await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await buttons.last().click()
    await expect(name).toHaveText('Peach')
    expect(await panel.evaluate(el => el.getBoundingClientRect().height)).toBe(height)
    await buttons.last().press('Enter')
    await expect(panel.locator('[aria-pressed=true]')).toHaveCount(0)
    await expect(panel).toHaveCSS('opacity', '1')
  })
})
