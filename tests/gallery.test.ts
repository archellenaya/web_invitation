import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { Gallery } from '../src/sections/Gallery'

test('empty or unregistered galleries have no broken controls', () => {
  for (const paths of [[], ['/missing.webp']]) {
    expect(renderToStaticMarkup(createElement(Gallery, { paths }))).toBe('')
  }
})
