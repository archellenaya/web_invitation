import { expect, test } from 'vitest'
import { cutoff, formLink, guestCounts, responderUrl, supportedParty } from '../src/utils/rsvp'

test('only official responder destinations survive and pre-existing answers are stripped', () => {
  const base = 'https://docs.google.com/forms/d/e/test/viewform'
  expect(responderUrl(base + '?entry.1=private#note')).toBe(base)
  expect(responderUrl('https://forms.gle/abc123')).toBe('https://forms.gle/abc123')
  for (const value of [null, 'javascript:alert(1)', 'https://forms.gle.evil.test/foo',
    'https://docs.google.com/forms/d/e/test/edit', 'https://docs.google.com/spreadsheets/d/id']) {
    expect(responderUrl(value)).toBeNull()
  }
})

test('guest counts enforce attendance, whole numbers and safe arithmetic', () => {
  expect(guestCounts('', '1', '2')).toBeNull()
  for (const invalid of ['', '-1', '1.5', '1e2', ' ', '9007199254740992']) {
    expect(guestCounts('Yes', invalid, '1')).toBeNull()
  }
  expect(guestCounts('Yes', '0', '0')).toBeNull()
  expect(guestCounts('Yes', '0', '1')?.total).toBe(1)
  expect(guestCounts('Yes', '2', '3')?.total).toBe(5)
  expect(guestCounts('No', '2', '3')).toEqual({ adults: 0, children: 0, total: 0 })
})

test('cutoff accepts explicit offsets and rejects ambiguous or impossible dates', () => {
  expect(cutoff(null)).toBe(Infinity)
  expect(cutoff('2027-01-15T18:00:00+08:00')).toBe(Date.parse('2027-01-15T10:00Z'))
  expect(cutoff('2027-01-15T18:00')).toBeNaN()
  expect(cutoff('2027-02-30T00:00Z')).toBeNaN()
})

test('short forms or invalid mappings open without prefilled fields', () => {
  const counts = { adults: 1, children: 1, total: 2 }
  const base = 'https://docs.google.com/forms/d/e/test/viewform'
  const short = 'https://forms.gle/abc123'
  expect(formLink(base, ['entry.1', 'entry.1', null], 'Yes', counts)).toBe(base)
  expect(formLink(short, ['entry.1','entry.2','entry.3'], 'Yes', counts)).toBe(short)
})

test('date-only deadlines include the entire final Manila day', () => {
  expect(cutoff('2027-01-10')).toBe(Date.parse('2027-01-10T16:00:00Z'))
  expect(cutoff('2027-02-30')).toBeNaN()
})

test('hosted count options prevent sending unsupported answers', () => {
  const choices = ['0', '1', '2', '3']
  expect(supportedParty(choices, { adults: 2, children: 1 })).toBe(true)
  expect(supportedParty(choices, { adults: 2, children: 0 })).toBe(true)
  expect(supportedParty(choices, { adults: 0, children: 0 })).toBe(true)
  expect(supportedParty(choices, { adults: 4, children: 0 })).toBe(false)
  expect(supportedParty(choices, { adults: 0, children: 4 })).toBe(false)
  expect(supportedParty([], { adults: 0, children: 0 })).toBe(true)
})
