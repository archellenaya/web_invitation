import type { decorations } from '../../config/assets'

export function Candy({ name, lazy }: { name: typeof decorations[number]; lazy?: boolean }) {
  return (
    <img className={'candy ' + name} src={'/images/decorations/' + name + '.webp'}
      loading={lazy ? 'lazy' : undefined} width={512} height={512} alt="" draggable={false} />
  )
}
