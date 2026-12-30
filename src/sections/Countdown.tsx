import { useEffect, useState } from 'react'
import { event } from '../config/event'
import { createSchedule } from '../utils/schedule'

const schedule = createSchedule(event)

export function Countdown() {
  const [now, setNow] = useState(Date.now)
  const { today, ended, seconds } = schedule.at(now)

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
    <section data-narration="details" className="countdown" aria-labelledby="countdown-title">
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
                <dd key={value}>{String(value).padStart(2, '0')}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}
