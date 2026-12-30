import type { decorations } from '../../config/assets'
import { interaction } from '../../config/interaction'
import { InteractiveCandy } from './InteractiveCandy'

const playful = ['lollipop', 'candy-cane', 'cupcake', 'wrapped-candy', 'heart-candy', 'gift-box', 'balloons']

interface Props {
  name: typeof decorations[number]
  lazy?: boolean
  depth?: number
  orbit?: boolean
}

export function Candy({ name, lazy, depth, orbit }: Props) {
  const className = 'candy ' + (orbit ? 'orbit' : name)
  const image = {
    src: '/images/decorations/' + name + '.webp',
    width: 512, height: 512, alt: '', draggable: false,
  }
  if (interaction.enableInteractiveCandies && playful.includes(name)) {
    return (
      <InteractiveCandy name={name} className={className} depth={depth}>
        <img {...image} loading={lazy ? 'lazy' : undefined} />
      </InteractiveCandy>
    )
  }
  return <img {...image} data-depth={depth} className={className} loading={lazy ? 'lazy' : undefined} />
}
