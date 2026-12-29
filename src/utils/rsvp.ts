export function responderUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    const full = url.hostname === 'docs.google.com' &&
      /^\/forms\/d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(url.pathname)
    const short = url.hostname === 'forms.gle' && /^\/[\w-]+\/?$/.test(url.pathname)
    // Never forward query parameters from a copied link or an existing response.
    return full || short ? url.origin + url.pathname : null
  } catch {
    return null
  }
}

export function cutoff(value: string | null): number {
  if (!value) return Infinity
  // A date alone includes the entire day in Manila (UTC+8).
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return cutoff(value + 'T00:00:00+08:00') + 86400000
  }
  if (!/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?(Z|[+-]\d\d:\d\d)$/.test(value)) return NaN
  const date = value.slice(0, 10)
  const midnight = new Date(date + 'T00:00:00Z')
  if (!Number.isFinite(+midnight) || !midnight.toISOString().startsWith(date)) return NaN
  return Date.parse(value)
}

export type Attendance = 'Yes' | 'No' | ''

export function guestCounts(answer: Attendance, adults: string, children: string) {
  if (!answer) return null
  if (answer === 'No') return { adults: 0, children: 0, total: 0 }
  if (![adults, children].every(n => /^\d+$/.test(n))) return null
  const total = Number(adults) + Number(children)
  if (!Number.isSafeInteger(total) || total < 1) return null
  return { adults: Number(adults), children: Number(children), total }
}

export function formLink(base: string, entries: (string | null)[], answer: Attendance,
  counts: NonNullable<ReturnType<typeof guestCounts>>) {
  const url = new URL(base)
  if (url.hostname === 'docs.google.com' && entries.length === 3 && new Set(entries).size === 3 &&
      entries.every((key): key is string => !!key && /^entry\.\d+$/.test(key))) {
    url.searchParams.set('usp', 'pp_url')
    const values = [answer, counts.adults, counts.children]
    entries.forEach((key, i) => url.searchParams.set(key, String(values[i])))
  }
  return url.href
}

export function supportedParty(options: string[], counts: { adults: number; children: number }) {
  return !options.length || [counts.adults, counts.children].every(n => options.includes(String(n)))
}
