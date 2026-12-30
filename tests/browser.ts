import { test as base } from '@playwright/test'

export { expect } from '@playwright/test'

// Keep third-party map scripts and network timing out of local regression runs.
// The schedule failure test overrides this route with its own abort handler.
export const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://www.google.com/maps/**', route =>
      route.fulfill({ contentType: 'text/html', body: '<title>Map fixture</title>' }))
    await use(page)
  },
})
