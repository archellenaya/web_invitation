import { Candy } from '../components/decorations/Candy'
import { Check, Heart, PartyPopper } from 'lucide-react'
import { DirectReply } from '../components/rsvp/DirectReply'
import { useEffect, useRef, useState } from 'react'
import { event } from '../config/event'
import { cutoff, formLink, guestCounts, responderUrl, supportedParty, type Attendance } from '../utils/rsvp'
import '../styles/rsvp.css'

const { googleFormsUrl, deadline, entries, countOptions } = event.rsvp
const base = responderUrl(googleFormsUrl)
const end = cutoff(deadline)
const wholeDay = deadline?.length === 10
const deadlineText = Number.isFinite(end) && new Intl.DateTimeFormat('en-US', {
  timeZone: event.timezone, dateStyle: 'long', timeStyle: wholeDay ? undefined : 'short',
}).format(wholeDay ? end - 1 : end)

export function RSVP() {
  const [closed, setClosed] = useState(() => Date.now() >= end)
  const [answer, setAnswer] = useState<Attendance>('')
  const [adults, setAdults] = useState('0')
  const [children, setChildren] = useState('0')
  const [error, setError] = useState('')
  const [opened, setOpened] = useState(false)
  const locked = useRef(false)
  const counts = guestCounts(answer, adults, children)
  const direct = counts && !supportedParty(countOptions, counts)

  useEffect(() => {
    if (!Number.isFinite(end) || closed) return
    let timer: number
    function check() {
      window.clearTimeout(timer)
      const remaining = end - Date.now()
      if (remaining <= 0) setClosed(true)
      else timer = window.setTimeout(check, Math.min(remaining, 2147483647))
    }
    check()
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [closed])

  function proceed() {
    if (locked.current || !base || Number.isNaN(end)) return
    if (Date.now() >= end) return setClosed(true)
    if (!answer) return setError('Please select Yes or No.')
    if (!counts) return setError('Enter whole numbers of zero or more, with at least one guest attending.')
    if (direct) return
    if (!navigator.onLine) return setError('You appear to be offline. Reconnect and try again.')
    locked.current = true
    try {
      window.open(formLink(base, entries, answer, counts), '_blank', 'noopener,noreferrer')
    } catch {
      locked.current = false
      setError('Could not open Google Forms. Allow pop-ups and try again.')
      return
    }
    setError('')
    setOpened(true)
  }

  return (
    <section id="rsvp" tabIndex={-1} data-narration="rsvp" className="rsvp" aria-labelledby="rsvp-title">
      <Candy name="cupcake" lazy />
      <h2 id="rsvp-title">Will You Join Our Sweet Celebration?</h2>
      {closed ? <p role="status">RSVPs are closed.</p> :
        !base || Number.isNaN(end) ? <p>RSVP details will be available soon.</p> : (
          <>
            {deadlineText && <p>Reply by {deadlineText}</p>}
            <fieldset onChange={() => setError('')} disabled={opened}>
              <legend>Will you attend?</legend>
              <div className="attendance">
                {(['Yes', 'No'] as const).map(option => (
                  <label key={option}>
                    <input type="radio" name="attendance" value={option} checked={answer === option}
                      onChange={() => {
                        setAnswer(option)
                        if (option === 'No') { setAdults('0'); setChildren('0') }
                      }} />
                    <span className="attendance-card">
                      {option === 'Yes' ? <PartyPopper aria-hidden="true" /> : <Heart aria-hidden="true" />}
                      {option}
                      <Check className="choice-check" aria-hidden="true" />
                    </span>
                  </label>
                ))}
              </div>
              <div className="party-fields" inert={answer !== 'Yes'}>
                <div className="party">
                  <label>Adults<input type="number" min="0" step="1" inputMode="numeric"
                    value={adults} onChange={e => setAdults(e.target.value)} /></label>
                  <label>Children<input type="number" min="0" step="1" inputMode="numeric"
                    value={children} onChange={e => setChildren(e.target.value)} /></label>
                </div>
              </div>
            </fieldset>
            {answer && <p aria-live="polite">Total guests: <strong>{counts?.total ?? (adults === '0' && children === '0' ? 0 : '—')}</strong></p>}
            {error && <p role="alert">{error}</p>}
            <DirectReply counts={direct ? counts : null} deadline={end} onExpire={() => setClosed(true)} />
            {!direct && (opened ? <>
              <p role="status">Check Google Forms for confirmation. If your response was recorded, thank you! Please submit only once. If the form didn’t open, allow pop-ups and try again.</p>
              <button onClick={() => { locked.current = false; setOpened(false) }}>Review answers</button>
            </> : <>
              <p>{answer === 'No'
                ? 'Enter your full name in Google Forms, confirm No and choose Next. This skips guest details. Choose Submit on the final page.'
                : 'Enter your full name in Google Forms, then check your guest counts and add an optional message for Aria. Choose Submit there to finish.'}</p>
              <button onClick={proceed}>Continue to Google Forms ↗</button>
            </>)}
          </>
        )}
    </section>
  )
}
