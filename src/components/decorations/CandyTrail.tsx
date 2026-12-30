import { Candy } from './Candy'

export function CandyTrail() {
  return (
    <div className="candy-trail">
      <img data-depth="-15" src="/images/decorations/candy-path.webp" width="768" height="1536" loading="lazy" alt="" />
      <Candy name="gift-box" lazy />
      <svg aria-hidden="true" className="sugar-thread" viewBox="0 0 600 150" preserveAspectRatio="none" fill="none">
        <path d="M110 59 C150 120 232 101 213 61 C197 35 170 83 270 80
          M330 71 C420 52 396 110 376 86 C349 48 445 23 503 106"
          stroke="currentColor" strokeWidth="5" strokeDasharray="0 15" strokeLinecap="round" />
      </svg>
      <Candy name="wrapped-candy" depth={60} lazy />
      <Candy name="magic-sparkles" depth={-75} lazy />
      <Candy name="wrapped-candy" orbit /><Candy name="wrapped-candy" orbit />
    </div>
  )
}
