// Array order is display order. Dimensions describe the full-size gallery export.
export const galleryImages: GalleryImage[] = [
  photo('aria-month-01.webp', 'Aria at one month in a yellow polka-dot dress beside a cake', 1600, 1173),
  photo('aria-month-02.webp', 'Aria at two months in a pink skirt beside a chocolate cake', 1600, 2133),
  photo('aria-month-03.webp', 'Aria at three months wearing a green mermaid tail', 828, 749),
  photo('aria-month-04.webp', 'Aria at four months in a red polka-dot outfit on a pink blanket', 1600, 1908),
  photo('aria-month-05.webp', 'Aria at five months in a blue and yellow crocheted dress', 1600, 1200),
  photo('aria-month-06.webp', 'Aria at six months smiling in a pink bow on a purple blanket', 1600, 1200),
  photo('aria-month-07.webp', 'Aria at seven months in a brown bow and white knee socks', 1600, 1200),
  photo('aria-month-08.webp', 'Aria at eight months smiling in a red hooded cape', 1600, 1200),
  photo('aria-month-09.webp', 'Aria at nine months sitting beside a yellow plush toy and a birthday cake', 1600, 1265),
  photo('aria-month-10.webp', 'Aria at ten months holding her milestone sign beside a cake', 1600, 2133),
  photo('aria-month-11.webp', 'Aria at eleven months wearing a plaid bow and holding her milestone sign', 1600, 2133),
]

export type GalleryImage = ReturnType<typeof photo>

export function photo(file: string, alt: string, width: number, height: number, widths = [384, 768]) {
  const directory = '/images/gallery'
  const src = directory + '/' + file
  const sizes = [...new Set(widths)].sort((a, b) => a - b)
  const variants = sizes.filter(size => size < width).map(size => ({
    src: directory + '/responsive/' + size + '-' + file, width: size,
  }))
  variants.push({ src, width })
  const srcSet = variants.map(image => image.src + ' ' + image.width + 'w').join(', ')
  return { file, src, alt, width, height, variants, srcSet, thumbnail: variants[0].src }
}
