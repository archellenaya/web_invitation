import { expect, test } from 'vitest'
import { interaction } from '../src/config/interaction'
import { readGuestName } from '../src/hooks/useGuestName'

test('missing, blank and disabled names use generic messages', () => {
  for (const search of ['', '?guest=', '?guest=+%09%20', '?guest=%00']) {
    expect(readGuestName(search)).toBe('')
  }
  expect(readGuestName('?guest=John', { ...interaction, enablePersonalizedGreeting: false })).toBe('')
})

test('the first name is decoded once and whitespace is normalized', () => {
  expect(readGuestName('?guest=John%20and%20Mary')).toBe('John and Mary')
  expect(readGuestName('?guest=+Zoë++%26+李%2B%2520+&guest=ignore')).toBe('Zoë & 李+%20')
  expect(readGuestName('?guest=Enaya%20Family')).toBe('Enaya Family')
})

test('the limit preserves complete graphemes and bounds long combining sequences', () => {
  const settings = { ...interaction, maximumGuestNameLength: 2 }
  expect(readGuestName('?guest=é👩‍👧xyz', settings)).toBe('é👩‍👧')
  expect(readGuestName('?guest=x' + '\u0301'.repeat(1000))).toBe('')
  expect(readGuestName('?guest=test', { ...settings, maximumGuestNameLength: -1 })).toBe('')
})
