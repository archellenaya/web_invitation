import { test, expect } from './browser'
import { event } from '../src/config/event'

test('production RSVP respects the configured form, options and Manila cutoff', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-10T15:55:00Z'))
  await page.addInitScript(() => {
    window.open = url => {
      document.body.dataset.handoff = String(url)
      return null
    }
  })
  await page.goto('/')
  await page.locator('.skip').click()
  if (!event.rsvp.googleFormsUrl) {
    await expect(page.getByText('RSVP details will be available soon.')).toBeVisible()
    await expect(page.locator('.rsvp button:not(.candy-hit)')).toHaveCount(0)
    return
  }
  const panel = page.locator('.rsvp')
  await expect(panel).toContainText('January 10, 2027')
  const next = panel.getByRole('button', { name: /Continue to Google Forms/ })
  await panel.getByLabel('Yes', { exact: true }).check()
  await next.click()
  await expect(panel.getByRole('alert')).toContainText('at least one')
  await expect(page.locator('body')).not.toHaveAttribute('data-handoff')
  for (const [adults, children] of [[2, 0], [0, 1], [2, 1], [3, 3]]) {
    await panel.getByRole('spinbutton', { name: 'Adults' }).fill(String(adults))
    await panel.getByRole('spinbutton', { name: 'Children' }).fill(String(children))
    await expect(panel.getByText('Total guests: ' + (adults + children))).toBeVisible()
    await next.click()
    await expect(page.locator('body')).toHaveAttribute('data-handoff',
      event.rsvp.googleFormsUrl + '?usp=pp_url&entry.685461291=Yes&entry.962249730=' + adults + '&entry.458407444=' + children)
    await panel.getByText('Review answers').click()
  }
  await panel.getByLabel('No', { exact: true }).check()
  await expect(panel.getByText('Total guests: 0')).toBeVisible()
  await expect(panel.getByRole('spinbutton')).toHaveCount(0)
  await expect(panel).toContainText('confirm No and choose Next')
  await next.click()
  await expect(page.locator('body')).toHaveAttribute('data-handoff',
    event.rsvp.googleFormsUrl + '?usp=pp_url&entry.685461291=No&entry.962249730=0&entry.458407444=0')
  await page.clock.setFixedTime(new Date('2027-01-10T16:00:00Z'))
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect(panel.getByText('RSVPs are closed.')).toBeVisible()
})

test.describe('isolated RSVP fixture', () => {
  test.use({ viewport: { width: 320, height: 700 }, hasTouch: true, timezoneId: 'America/Los_Angeles' })
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.open = (url) => {
        document.body.dataset.handoff = String(url)
        document.body.dataset.opens = String(Number(document.body.dataset.opens || 0) + 1)
        return null
      }
    })
    await page.clock.install({ time: new Date('2027-01-15T09:58:00Z') })
    await page.goto('http://127.0.0.1:5174/?guest=John%20and%20Mary')
    await page.locator('.skip').click()
    await page.locator('.rsvp').scrollIntoViewIfNeeded()
    await page.clock.pauseAt(new Date('2027-01-15T09:59:00Z'))
  })

  test('attendance cards support touch, arrow keys and reduced motion', async ({ page }) => {
    const panel = page.locator('.rsvp')
    const yes = panel.getByRole('radio', { name: 'Yes' })
    const no = panel.getByRole('radio', { name: 'No' })
    const fields = panel.locator('.party-fields')
    await expect(panel.locator('.cupcake')).toHaveCSS('animation-play-state', 'running')
    await expect(panel.getByRole('spinbutton')).toHaveCount(0)
    await yes.tap()
    await expect(yes).toBeChecked()
    await expect(panel.locator('input:checked + span .choice-check')).toBeVisible()
    await expect(fields).toHaveCSS('transition-property', /grid-template-rows/)
    await panel.getByLabel('Adults').fill('2')
    await yes.focus()
    await page.keyboard.press('ArrowRight')
    await expect(no).toBeChecked()
    await expect(no).toBeFocused()
    await expect(panel.locator('input:checked + span')).toHaveCSS('outline-style', 'solid')
    await expect(panel.getByRole('spinbutton')).toHaveCount(0)
    await page.keyboard.press('Tab')
    await expect(panel.getByRole('button', { name: /Continue/ })).toBeFocused()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await no.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(yes).toBeChecked()
    await expect(panel.getByLabel('Adults')).toHaveValue('0')
    await expect(panel.locator('.cupcake')).toHaveCSS('animation-name', 'none')
    await expect(fields).toHaveCSS('transition-duration', '0s')
    await expect(page.locator('body')).not.toHaveAttribute('data-opens')
  })

  test('attendance cards and guest fields keep clear of audio controls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.getByLabel('Yes', { exact: true }).check()
    for (const width of [320, 360, 390, 440, 441, 568, 768, 1280]) {
      await page.setViewportSize({ width, height: width === 568 ? 320 : 700 })
      const fits = await page.locator('.rsvp').evaluate(panel => {
        const audio = document.querySelectorAll('.voice-controls, .music-control')
        const limit = Math.min(...Array.from(audio, el => el.getBoundingClientRect().left))
        return panel.scrollWidth <= panel.clientWidth &&
          Array.from(panel.querySelectorAll('input, button')).every(el => {
            const box = el.getBoundingClientRect()
            return box.left >= 0 && box.right < limit && box.height >= 44
          })
      })
      expect(fits, width + 'px').toBe(true)
    }
  })

  test('validates the party and hands off once without claiming submission', async ({ page }) => {
    const next = page.getByRole('button', { name: /Continue to Google Forms/ })
    await next.click()
    await expect(page.getByRole('alert')).toContainText('Yes or No')
    await page.getByLabel('Yes', { exact: true }).check()
    await next.click()
    await expect(page.getByRole('alert')).toContainText('at least one')
    for (const value of ['', '-1', '1.5']) {
      await page.getByLabel('Adults').fill(value)
      await next.click()
      await expect(page.getByRole('alert')).toBeVisible()
    }
    await page.getByLabel('Adults').fill('2')
    await page.getByLabel('Children').fill('3')
    await expect(page.getByText('Total guests: 5')).toBeVisible()
    await next.evaluate((button: HTMLButtonElement) => { button.click(); button.click() })
    await expect(page.locator('body')).toHaveAttribute('data-opens', '1')
    await expect(page.locator('body')).toHaveAttribute('data-handoff',
      'https://docs.google.com/forms/d/e/test-form/viewform?usp=pp_url&entry.101=Yes&entry.102=2&entry.103=3')
    await expect(page.locator('.rsvp [role=status]')).toContainText('Check Google Forms')
    await page.getByText('Review answers').click()
    await page.getByLabel('No', { exact: true }).check()
    await expect(page.getByText('Total guests: 0')).toBeVisible()
    await next.click()
    await expect(page.locator('body')).toHaveAttribute('data-handoff', /entry.101=No&entry.102=0&entry.103=0$/)
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320)
  })

  test('a browser exception unlocks the next attempt without losing answers', async ({ page }) => {
    await page.evaluate(() => {
      const retry = window.open
      window.open = () => {
        window.open = retry
        throw new DOMException('Cannot open a new tab', 'SecurityError')
      }
    })
    await page.getByLabel('No', { exact: true }).check()
    const next = page.getByRole('button', { name: /Continue to Google Forms/ })
    await next.click()
    await expect(page.getByRole('alert')).toContainText('Could not open')
    await expect(page.locator('body')).not.toHaveAttribute('data-opens')
    await next.click()
    await expect(page.locator('body')).toHaveAttribute('data-opens', '1')
    await expect(page.getByRole('alert')).toHaveCount(0)
  })

  test('offline handoff is retryable and closes at the Manila deadline', async ({ page }) => {
    await page.getByLabel('No', { exact: true }).check()
    await page.evaluate(() => Object.defineProperty(navigator, 'onLine', { value: false }))
    await page.locator('.rsvp button:not(.candy-hit)').click()
    await expect(page.getByRole('alert')).toContainText('offline')
    await page.clock.fastForward(59999)
    await expect(page.locator('.rsvp button:not(.candy-hit)')).toBeVisible()
    await page.clock.fastForward(1)
    await expect(page.getByText('RSVPs are closed.')).toBeVisible()
    await expect(page.locator('.rsvp button:not(.candy-hit)')).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveAttribute('data-opens')
  })
})

test('unsupported parties can prepare a private reply without submitting', async ({ page }) => {
  test.skip(!event.rsvp.countOptions.length, 'No hosted count restriction')
  await page.setViewportSize({ width: 320, height: 700 })
  await page.clock.setFixedTime(new Date('2027-01-10T15:55:00Z'))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (value: string) => {
        if (document.body.dataset.copy) throw new Error('denied')
        document.body.dataset.copy = value
      },
    } })
  })
  await page.goto('/')
  await page.locator('.skip').click()
  const panel = page.locator('.rsvp')
  await panel.getByLabel('Yes', { exact: true }).check()
  await panel.getByRole('spinbutton', { name: 'Children' }).fill('4')
  const name = panel.getByLabel('Guest or family name')
  const copy = panel.getByText('Copy RSVP')
  await name.fill('  ')
  await expect(copy).toBeDisabled()
  await name.fill('Test family')
  await panel.getByLabel('Message for Aria (optional)').fill('Happy birthday!')
  await copy.click()
  await expect(panel.getByRole('status')).toContainText('Paste and send')
  await expect(page.locator('body')).toHaveAttribute('data-copy', /Test family.*Children: 4.*Total: 4.*Happy birthday!/s)
  await panel.getByLabel('No', { exact: true }).check()
  await expect(copy).toHaveCount(0)
  await panel.getByLabel('Yes', { exact: true }).check()
  await panel.getByRole('spinbutton', { name: 'Adults' }).fill('4')
  await expect(name).toHaveValue('Test family')
  await expect(panel.getByRole('status')).toBeEmpty()
  await panel.getByRole('spinbutton', { name: 'Adults' }).fill('')
  await panel.getByRole('spinbutton', { name: 'Adults' }).fill('2')
  await panel.getByRole('spinbutton', { name: 'Children' }).fill('1')
  await expect(panel.getByText(/Continue to Google Forms/)).toBeVisible()
  await panel.getByRole('spinbutton', { name: 'Adults' }).fill('4')
  await panel.getByRole('spinbutton', { name: 'Children' }).fill('0')
  await expect(name).toHaveValue('Test family')
  await expect(panel.getByLabel('Message for Aria (optional)')).toHaveValue('Happy birthday!')
  await name.fill('Another family')
  await copy.click()
  await expect(panel.getByRole('status')).toContainText('manually')
  await expect(panel.getByLabel('Reply preview')).toHaveValue(/Adults: 4 · Children: 0 · Total: 4/)
  await expect(panel.getByLabel('Reply preview')).toBeFocused()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(320)
  await page.clock.setFixedTime(new Date('2027-01-10T16:00:00Z'))
  await copy.click()
  await expect(panel.getByText('RSVPs are closed.')).toBeVisible()
})
