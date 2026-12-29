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
  const param = (key: string) => url.searchParams.get(key)?.trim()
  if (url.hostname === 'maps.app.goo.gl' && /^\/[a-zA-Z0-9_-]+\/?$/.test(url.pathname)) return url
  if (url.hostname === 'maps.google.com' && param('q')) return url
  if (!['google.com', 'www.google.com'].includes(url.hostname)) return null

  const [, root, action, ...parts] = url.pathname.split('/')
  if (root !== 'maps') return null
  if (action === 'embed' && !parts.length) {
    const payload = param('pb') ?? ''
    if (!/^!\d+[a-z].+/i.test(payload)) return null
    // Coordinate pins encode latitude and longitude together in the !1s field.
    const pin = payload.match(/!1s(-?[\d.]+),\s*(-?[\d.]+)(?:!|$)/)
    if (pin && !(Math.abs(Number(pin[1])) <= 90 && Math.abs(Number(pin[2])) <= 180)) return null
    return url
  }
  if (action === 'dir' && (param('destination') || parts[1])) return url
  if ((action === 'place' || action === 'search') && parts[0]) return url
  if ((!action || action === 'search') && (param('q') || param('query'))) return url
  if (/^@-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?(?:,|$)/.test(action)) return url
  return null
}

export function mapLinks(place: typeof event.ceremony, enabled: boolean) {
  if (place.locationEnabled === false) return { embed: null, directions: null }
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
