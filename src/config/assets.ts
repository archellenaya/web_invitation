const descriptions = {
  candyland: 'Aria in a pink candy dress in front of a rainbow and candy castle',
  sitting: 'Aria sitting in a pastel dress with a candy bow in her curls',
  cupcake: 'Aria smiling in a cupcake headband',
  'pink-hat': 'Aria waving in a pink knitted hat with braids',
  walker: 'Aria sitting in her pink walker in Candyland',
  'month-01': 'Aria 1st month birthday photo',
}

export const portraits = Object.entries(descriptions).map(([name, alt]) => {
  const file = 'aria-' + name + '.webp'
  const src = '/images/' + file
  // The month-one files are identical full-size copies. Reuse one URL for both views.
  if (name === 'month-01') return { src, alt, width: 2129, height: 1561, srcSet: undefined }
  return {
    src, alt, width: 1097, height: 1200,
    srcSet: [
      '/images/responsive/384-' + file + ' 384w',
      '/images/responsive/768-' + file + ' 768w',
      src + ' 1097w',
    ].join(', '),
  }
})

export const decorations = [
  'rainbow', 'candy-cane', 'candy-castle', 'lollipop', 'cupcake',
  'candy-hills', 'cotton-candy-cloud', 'balloons', 'wrapped-candy', 'magic-sparkles',
  'gift-box', 'chapel', 'birthday-cake', 'heart-candy',
] as const
