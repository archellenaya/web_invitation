import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import sharp from 'sharp'
import { galleryImages, photo, type GalleryImage } from '../src/config/gallery'
import { Gallery } from '../src/sections/Gallery'

const render = (photos: GalleryImage[]) => renderToStaticMarkup(createElement(Gallery, { photos }))

const first = photo('first.webp', 'First photo', 1000, 800)
const second = photo('second.webp', 'Second photo', 600, 900, [200, 400])

test('custom widths select the thumbnail and skip oversized variants', () => {
  const small = photo('small.webp', 'Small photo', 500, 400, [768, 384, 128])
  expect(small.thumbnail).toBe('/images/gallery/responsive/128-small.webp')
  expect(small.variants.map(item => item.width)).toEqual([128, 384, 500])
})

test('empty galleries have no broken controls', () => {
  expect(render([])).toBe('')
})

test('one photo can enlarge without redundant navigation', () => {
  const html = render([first])
  expect(html).toContain('Enlarge photo')
  expect(html).not.toMatch(/photo-nav|thumbnails|photo-stack|candy-pages/)
})

test('a reordered selection uses its own first image and thumbnail order', () => {
  const html = render([second, first])
  expect(html).toContain('Enlarge photo: ' + second.alt)
  expect(html.indexOf(second.thumbnail)).toBeLessThan(html.indexOf(first.thumbnail))
  expect(html).toContain('1 of 2')
})

test('gallery exports have the configured widths and preserve source proportions', async () => {
  expect(new Set(galleryImages.map(photo => photo.src)).size).toBe(galleryImages.length)
  for (const photo of galleryImages) {
    const { autoOrient: source } = await sharp('assets/gallery/' + photo.file).metadata()
    expect(photo.alt.trim()).not.toBe('')
    for (const variant of photo.variants) {
      expect(variant.src).toMatch(/^\/images\/gallery\//)
      const image = await sharp('public' + variant.src).metadata()
      expect(image.format).toBe('webp')
      expect(image.exif).toBeUndefined()
      expect(image.width).toBe(variant.width)
      expect(image.height).toBe(Math.round(source.height * variant.width / source.width))
      if (variant.src === photo.src) expect(image.height).toBe(photo.height)
    }
  }
})
