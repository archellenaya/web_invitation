// Hosting dashboards can pass dotenv references through as literal strings.
export function resolveMapSettings(
  settings: Record<string, string | undefined>,
  saved: Record<string, string | undefined>,
) {
  for (const venue of ['CEREMONY', 'RECEPTION']) {
    for (const field of ['MAPS_URL', 'EMBED_URL']) {
      const key = 'VITE_' + venue + '_' + field
      const source = 'SAVED_' + field
      if (settings[key]?.trim() !== '${' + source + '}') continue
      const url = saved[source]?.trim()
      if (!url || url.includes('${')) throw new Error('Missing URL for ' + source)
      settings[key] = url
    }
  }
}
