import type { event } from '../config/event'

function googleMap(value?: string | null) {
  if (!value) return null
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
  if (url.hostname === 'maps.app.goo.gl' && url.pathname.length > 1) return url
  if (url.hostname === 'maps.google.com' && url.searchParams.get('q')) return url
  if (['google.com', 'www.google.com'].includes(url.hostname) &&
    /^\/maps(?:\/|\?|$)/.test(url.pathname) &&
    (url.pathname.length > 6 || url.searchParams.get('q') || url.searchParams.get('query'))) return url
  return null
}

export function mapLinks(place: typeof event.ceremony, enabled: boolean) {
  const link = googleMap(place.mapsUrl)
  const frame = googleMap(place.embedUrl) ?? link
  const embed = enabled && frame?.hostname === 'www.google.com' &&
    frame.pathname === '/maps/embed' && frame.searchParams.get('pb')?.startsWith('!')
    ? frame.href : null
  const address = place.address?.trim()
  const directions = link && !link.pathname.startsWith('/maps/embed') ? link.href
    : address ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address) : null
  return { embed, directions }
}
