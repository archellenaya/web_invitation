import { Candy } from './Candy'
import { observeSweets } from './observeSweets'

export function CandyTrail() {
  return (
    <div className="candy-trail" aria-hidden="true" ref={observeSweets}>
      <img src="/images/decorations/candy-path.webp" width="768" height="1536" loading="lazy" alt="" />
      <Candy name="wrapped-candy" lazy />
      <Candy name="magic-sparkles" lazy />
    </div>
  )
}
