import { useState } from 'react'
import { interaction } from '../config/interaction'

// Display text only. Never use this value to identify an RSVP respondent.
export function readGuestName(search: string, settings = interaction) {
  if (!settings.enablePersonalizedGreeting) return ''
  const value = new URLSearchParams(search).get('guest')
  if (!value) return ''
  const name = value.replace(/\s+/gu, ' ').replace(/[\p{Cc}\p{Bidi_Control}]/gu, '').trim()
  const limit = Math.max(0, Math.min(100, Math.floor(settings.maximumGuestNameLength)))
  if (!limit || !name) return ''
  if (typeof Intl.Segmenter !== 'function') return Array.from(name).slice(0, limit).join('').trimEnd()

  let result = ''
  let count = 0
  for (const { segment } of new Intl.Segmenter().segment(name)) {
    // Bound pathological combining sequences as well as visible characters.
    if (count >= limit || result.length + segment.length > 512) break
    result += segment
    count++
  }
  return result.trimEnd()
}

export function useGuestName() {
  const [guest] = useState(() => readGuestName(window.location.search))
  return guest
}
