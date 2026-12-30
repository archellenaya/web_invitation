import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { event } from '../config/event'
import { createSchedule } from '../utils/schedule'

const schedule = createSchedule(event)

function Digit({ digit }: { digit: string }) {
  const element = useRef<HTMLSpanElement>(null)
  const previous = useRef(digit)
  useLayoutEffect(() => {
    const node = element.current
    const changed = previous.current !== digit
    previous.current = digit
    if (!changed || !node?.closest('[data-floating]')) return
    // Restart even on consecutive ticks without replacing the timer or its labels.
    const roll = node.animate?.([
      { transform: 'translateY(-75%) rotateX(60deg)', opacity: .45 },
      { transform: 'translateY(5%) scaleY(.94)', offset: .75 },
      { transform: 'none', opacity: 1 },
    ], { duration: 320, easing: 'ease-out', id: 'digit-roll' })
    return () => roll?.cancel()
  }, [digit])
  return <span ref={element}>{digit}</span>
}

export function Countdown() {
  const [now, setNow] = useState(Date.now)
  const { today, ended, seconds } = schedule.at(now)

  const section = useRef<HTMLElement>(null)
  const previous = useRef(seconds)
  const celebrated = useRef(false)

  useEffect(() => {
    const crossed = previous.current && seconds === 0
    previous.current = seconds
    if (!crossed || ended || celebrated.current) return
    celebrated.current = true
    const scene = section.current
    if (!scene?.hasAttribute('data-floating') || document.hidden) return
    scene.classList.add('celebrating')
    const clear = () => scene.classList.remove('celebrating')
    const timeout = window.setTimeout(clear, 1100)
    return () => {
      window.clearTimeout(timeout)
      clear()
    }
  }, [seconds, ended])

  useEffect(() => {
    if (ended) return
    const refresh = () => setNow(Date.now())
    const timer = window.setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('pageshow', refresh)
    }
  }, [ended])

  const units = seconds === null ? null : {
    Days: Math.floor(seconds / 86400),
    Hours: Math.floor(seconds / 3600) % 24,
    Minutes: Math.floor(seconds / 60) % 60,
    Seconds: seconds % 60,
  }
  return (
    <section ref={section} id="countdown" tabIndex={-1} data-narration="details" className="countdown" aria-labelledby="countdown-title">
      <div className="sugar-burst" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} style={{ transform: `rotate(${i * 22.5}deg)` }} />
        ))}
      </div>
      <h2 className={today || ended ? undefined : 'banner-heading'} id="countdown-title" aria-live="polite">
        {ended ? event.messages.afterEvent : today ? event.messages.eventDay : 'A Sweet Celebration'}
      </h2>
      {!ended && seconds === null && <p>Start time to be announced</p>}
      {!ended && seconds !== null && seconds > 0 && units && (
        <div role="timer" aria-labelledby="countdown-title">
          <dl>
            {Object.entries(units).map(([unit, value]) => (
              <div key={unit}>
                <dt>{unit}</dt>
                <dd>
                  {Array.from(String(value).padStart(2, '0'), (digit, i) => (
                    <Digit key={i} digit={digit} />
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
