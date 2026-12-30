import { expect, test } from './browser'

test('staggered reveals run once, including lazy sections, without moving maps', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Element.prototype.animate
    Element.prototype.animate = function (frames, options) {
      if (typeof options === 'object' && options.id === 'storybook-reveal') {
        this.setAttribute('data-runs', String(Number(this.getAttribute('data-runs')) + 1))
        this.setAttribute('data-delay', String(options.delay))
      }
      return original.call(this, frames, options)
    }
  })
  await page.goto('/')
  await page.locator('.skip').click()
  const message = page.locator('#invitation')
  await message.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(message.locator('p').last()).toHaveAttribute('data-runs', '1')
  const delays = await message.locator('p').evaluateAll(lines => lines.map(el => Number(el.dataset.delay)))
  expect(delays[1]).toBeGreaterThan(delays[0])
  expect(delays[2]).toBeGreaterThan(delays[1])
  await message.focus()
  expect(await message.evaluate(el => el.getAnimations({ subtree: true }).some(a => a.id === 'storybook-reveal'))).toBe(false)

  await page.locator('.occasions').evaluate(el => el.scrollIntoView({ block: 'start' }))
  await expect(page.locator('.occasion h2').first()).toHaveAttribute('data-runs', '1')
  for (const card of await page.locator('.occasion').all()) {
    await card.locator('.venue-art').scrollIntoViewIfNeeded()
    for (const image of await card.locator('.venue-art img').all()) {
      await expect(image).toHaveAttribute('data-runs', '1')
    }
    await card.locator('dl').scrollIntoViewIfNeeded()
    const rows = card.locator('dl > div')
    await expect(rows.last()).toHaveAttribute('data-runs', '1')
    const offsets = await rows.evaluateAll(nodes => nodes.map(n => Number(n.dataset.delay)))
    expect(offsets.every((delay, i) => !i || delay > offsets[i - 1])).toBe(true)
    for (const action of await card.locator('a').all()) {
      await action.scrollIntoViewIfNeeded()
      await expect(action).toHaveAttribute('data-runs', '1')
    }
  }
  await expect(page.locator('iframe[data-runs], [data-runs] iframe')).toHaveCount(0)
  const gallery = page.locator('.gallery')
  await gallery.evaluate(el => el.scrollIntoView({ block: 'center' }))
  await expect(gallery.locator('h2')).toHaveAttribute('data-runs', '1')
  await page.locator('.closing').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.closing .love-divider')).toHaveAttribute('data-runs', '1')
  const stages = await page.locator('.closing > [data-runs]').evaluateAll(nodes =>
    nodes.map(n => [n.className || n.tagName, Number(n.dataset.delay)]))
  expect(stages).toEqual([['farewell', 0], ['H2', 210], ['signature', 420], ['love-divider', 630]])
  await page.evaluate(() => {
    window.scrollTo(0, 0)
    document.querySelector('.rsvp')?.scrollIntoView()
    document.querySelector('.gallery')?.scrollIntoView()
  })
  await expect(gallery).toHaveAttribute('data-floating', '')
  await expect(gallery.locator('h2')).toHaveAttribute('data-runs', '1')
  await expect(gallery.locator('h2')).toHaveCSS('opacity', '1')
})

test('trail motion suspends while hidden and responds to reduced motion', async ({ page }) => {
  await page.goto('/')
  await page.locator('.skip').click()
  const trail = page.locator('.candy-trail').first()
  const candy = trail.locator('.wrapped-candy')
  await trail.evaluate(el => el.scrollIntoView({ block: 'start' }))
  await expect(candy).toHaveCSS('animation-play-state', 'running')
  await expect.poll(() => candy.evaluate(el => el.style.translate)).not.toBe('')
  for (const hidden of [true, false]) {
    await page.evaluate(value => {
      Object.defineProperty(document, 'hidden', { configurable: true, value })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
    await expect(candy).toHaveCSS('animation-play-state', hidden ? 'paused' : 'running')
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(candy).toHaveCSS('animation-name', 'none')
  await expect.poll(() => candy.evaluate(el => el.style.translate)).toBe('')
  await page.locator('.rsvp').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.rsvp h2')).toHaveCSS('opacity', '1')
})

test('missing observers leave every section readable and links usable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { value: undefined })
  })
  await page.goto('/')
  await page.locator('.skip').click()
  await page.locator('.read-on').click()
  await expect(page.locator('#invitation')).toBeFocused()
  await expect(page.locator('.closing')).toBeVisible()
  for (const el of await page.locator('.wonderland h2, #invitation p').all()) {
    await expect(el).toHaveCSS('opacity', '1')
  }
})

test('decorations pause independently within a partially visible section', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/')
  await expect(page.locator('.mail')).toHaveCSS('animation-iteration-count', 'infinite')
  await page.locator('.skip').click()
  const ribbon = page.locator('.welcome .ribbon')
  const balloon = page.locator('.balloons').first()
  await expect(balloon).toHaveCSS('animation-iteration-count', 'infinite')
  await ribbon.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().bottom + 12))
  await expect(ribbon).toHaveCSS('animation-play-state', /^paused(, paused)?$/)
  await expect(balloon).toHaveCSS('animation-play-state', 'running')
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(ribbon).toHaveCSS('animation-play-state', 'running')
  for (const selector of ['.gift-box', '.flame', '.heart-candy']) {
    const item = page.locator(selector).first()
    await item.evaluate(el => el.scrollIntoView({ block: 'center' }))
    await expect(item).toHaveCSS('animation-iteration-count', 'infinite')
    await expect(item).toHaveCSS('animation-play-state', 'running')
  }
})
