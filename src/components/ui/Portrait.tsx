import type { portraits } from '../../config/assets'

interface Props {
  photo: typeof portraits[number]
  sizes: string
  priority?: boolean
}

export function Portrait({ photo, sizes, priority = false }: Props) {
  return (
    <img {...photo} className="portrait" sizes={sizes}
      loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
  )
}
