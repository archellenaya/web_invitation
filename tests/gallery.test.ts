import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { portraits } from '../src/config/assets'
import { Gallery } from '../src/sections/Gallery'

test('empty or unregistered galleries have no broken controls', () => {
  for (const paths of [[], ['/missing.webp']]) {
    expect(renderToStaticMarkup(createElement(Gallery, { paths }))).toBe('')
  }
})

test('one portrait can enlarge without redundant navigation', () => {
  const html = renderToStaticMarkup(createElement(Gallery, { paths: [portraits[0].src] }))
  expect(html).toContain('Enlarge photo')
  expect(html).not.toMatch(/photo-nav|thumbnails|photo-stack|candy-pages/)
})
