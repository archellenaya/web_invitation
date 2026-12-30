import type { decorations } from '../../config/assets'

interface Props {
  name: typeof decorations[number]
  lazy?: boolean
  depth?: number
}

export function Candy({ name, lazy, depth }: Props) {
  return (
    <img data-depth={depth} className={'candy ' + name} src={'/images/decorations/' + name + '.webp'}
      loading={lazy ? 'lazy' : undefined} width={512} height={512} alt="" draggable={false} />
  )
}
