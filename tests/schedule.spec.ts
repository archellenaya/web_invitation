import { expect, test } from '@playwright/test'
import { event } from '../src/config/event'

test.use({ timezoneId: 'America/Los_Angeles', reducedMotion: 'reduce' })

test('production shows only confirmed information', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  await expect(page.getByText('Start time to be announced')).toBeVisible()
  await expect(page.locator('.occasion h2')).toHaveText(['Dedication Ceremony', 'First Birthday Celebration'])
  await expect(page.locator('.occasion').getByText('January 23, 2027')).toHaveCount(2)
  await expect(page.locator('.occasion').getByText('To be announced')).toHaveCount(7)
  await expect(page.locator('.occasion a, iframe, [role=timer]')).toHaveCount(0)
})

test('sample schedule ticks, catches up and keeps both directions available without maps', async ({ page }) => {
  // Intercept the development module only. No test settings ship in the static build.
  const sample = {
    ...event, startTime: '10:00', endTime: '13:00',
    features: { ...event.features, maps: true },
    ceremony: { time: '10:00', name: 'Test chapel', mapsUrl: 'https://maps.app.goo.gl/testChapel',
      embedUrl: 'https://www.google.com/maps/embed?pb=!1m1' },
    reception: { time: '11:30', name: 'Test hall', address: 'Test Hall', dressCode: 'Pastel',
      embedUrl: 'https://www.google.com/maps/embed?pb=!1m2' },
  }
  await page.route('**/src/config/event.ts*', route => route.fulfill({
    contentType: 'application/javascript', body: 'export const event = ' + JSON.stringify(sample),
  }))
  const blocked: string[] = []
  await page.route('https://www.google.com/**', route => {
    blocked.push(route.request().url())
    return route.abort()
  })
  await page.clock.install({ time: new Date('2027-01-22T15:59:00Z') })
  await page.clock.pauseAt(new Date('2027-01-22T15:59:59Z'))
  await page.goto('http://127.0.0.1:5174/')
  await page.locator('.skip').click()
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
  await page.clock.setSystemTime(new Date('2027-01-23T05:00:00Z'))
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
  await expect(page.getByText(event.messages.afterEvent)).toBeVisible()
  await expect(page.locator('iframe[loading=lazy]')).toHaveCount(2)
  await page.locator('.occasions').scrollIntoViewIfNeeded()
  await expect.poll(() => blocked.sort()).toEqual([sample.ceremony.embedUrl, sample.reception.embedUrl])
  const links = page.getByRole('link', { name: 'Get Directions' })
  await expect(links.first()).toHaveAttribute('href', sample.ceremony.mapsUrl)
  await expect(links.last()).toHaveAttribute('href', /destination=Test%20Hall/)
  await expect(page.getByText('Pastel')).toBeVisible()
})
