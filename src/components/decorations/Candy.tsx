import type { decorations } from '../../config/assets'

export function Candy({ name }: { name: typeof decorations[number] }) {
  return (
    <img className={'candy ' + name} src={'/images/decorations/' + name + '.webp'}
      width={512} height={512} alt="" draggable={false} />
  )
}
