import { inView, scroll } from 'framer-motion'
import { Fragment, useEffect, useRef } from 'react'
import { ChevronDown } from 'lucide-react'
import { Candy } from '../components/decorations/Candy'
import { Portrait } from '../components/ui/Portrait'
import { portraits } from '../config/assets'
import { event } from '../config/event'

export function Hero() {
  const hero = useRef<HTMLElement>(null)
  useEffect(() => {
    const section = hero.current
    if (!section || !window.IntersectionObserver) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const layers = section.querySelectorAll<HTMLElement>('[data-depth]')
    let visible = false
    let stop: (() => void) | undefined

    function sync() {
      if (!section) return
      const active = visible && !document.hidden
      section.toggleAttribute('data-paused', !active)
      stop?.()
      stop = undefined
      if (reduced.matches) {
        layers.forEach(layer => layer.style.removeProperty('transform'))
      } else if (active) {
        stop = scroll((progress: number) => {
          layers.forEach(layer => {
            layer.style.transform = `translateY(${progress * Number(layer.dataset.depth)}%)`
          })
        }, { target: section, offset: ['start start', 'end start'] })
      }
    }

    const disconnect = inView(section, () => {
      visible = true
      sync()
      return () => {
        visible = false
        sync()
      }
    })
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      disconnect()
      stop?.()
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <section ref={hero} data-narration="welcome" className="welcome" aria-labelledby="celebrant">
      <header>
        <p>{event.messages.welcome}</p>
        <h1 id="celebrant" aria-label={event.celebrant}>
          {event.celebrant.split(' ').map((word, index) => (
            <Fragment key={index}>
              {index > 0 && ' '}
              <span aria-hidden="true" style={{ animationDelay: 120 + index * 150 + 'ms' }}>{word}</span>
            </Fragment>
          ))}
        </h1>
        <p className="ribbon">{event.title}</p>
        <time dateTime={event.date}>
          {new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: event.timezone })
            .format(new Date(event.date + 'T00:00:00Z'))}
        </time>
      </header>
      <div className="kingdom">
        <div className="sky" aria-hidden="true">
          <div className="cloudscape" data-depth="22">
            <Candy name="cotton-candy-cloud" /><Candy name="cotton-candy-cloud" />
            <Candy name="rainbow" />
          </div>
          <div className="castle-hill" data-depth="10">
            <Candy name="balloons" /><Candy name="balloons" />
            <Candy name="candy-castle" />
          </div>
          <div className="sweet-garden" data-depth="-5">
            <Candy name="candy-hills" />
            <Candy name="lollipop" /><Candy name="lollipop" />
          </div>
          <div className="stardust">
            <Candy name="magic-sparkles" />
            <Candy name="magic-sparkles" />
          </div>
        </div>
        {/* Outline in the seated portrait's 384 × 420 reference coordinates. */}
        <svg width="0" height="0" aria-hidden="true">
          <clipPath id="sitting" clipPathUnits="objectBoundingBox">
            <path transform="scale(.002604167 .002380952)" d="
              M128 20 Q134 18 139 5 L166 0 190 8 208 3 221 19
              Q244 17 250 51 L247 55 Q271 96 260 122 Q265 151 222 144
              L209 159 Q235 134 275 167 L267 190 254 207 Q282 239 282 265
              L318 279 316 290 338 299 337 308 362 332 344 356
              Q337 373 285 380 L250 418 223 420 196 410 168 420
              L130 420 105 391 Q42 389 17 368 L20 359 6 338 14 331
              L11 309 27 300 30 281 Q54 259 86 253 L91 213 73 193
              L81 166 113 150 145 153 140 135 Q77 119 91 94
              Q94 43 128 20Z" />
          </clipPath>
        </svg>
        <Portrait photo={portraits[1]} sizes="(max-width: 720px) 48vw, 340px" priority />
      </div>
      <a className="read-on" href="#invitation" aria-label="Read the invitation">
        <ChevronDown aria-hidden="true" />
      </a>
    </section>
  )
}
