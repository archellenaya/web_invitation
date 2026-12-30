import { mkdir, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import sharp from 'sharp'
import { galleryImages } from '../src/config/gallery.ts'

const seen = new Set<string>()
for (const photo of galleryImages) {
  if (!/^[\w-]+\.webp$/.test(photo.file) || seen.has(photo.file) || !photo.alt.trim()) {
    throw new Error('Use unique WebP filenames and nonempty alt text: ' + photo.file)
  }
  seen.add(photo.file)
  const input = 'assets/gallery/' + photo.file
  const source = await stat(input)
  const image = sharp(input).autoOrient()
  const { autoOrient: size } = await image.metadata()
  if (photo.width > size.width || Math.round(size.height * photo.width / size.width) !== photo.height) {
    throw new Error(photo.file + ': check export dimensions against ' + size.width + ' × ' + size.height)
  }
  for (const { width, src } of photo.variants) {
    const output = 'public' + src
    const existing = await stat(output).catch(() => null)
    if (existing && existing.mtimeMs >= source.mtimeMs && !process.argv.includes('--force')) {
      const metadata = await sharp(output).metadata()
      if (metadata.width === width && metadata.height === Math.round(size.height * width / size.width)) continue
    }
    await mkdir(dirname(output), { recursive: true })
    await image.clone().resize({ width }).webp({ quality: width === photo.width ? 86 : 80 }).toFile(output)
    console.log('Generated', output)
  }
}
