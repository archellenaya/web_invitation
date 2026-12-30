import { useState } from 'react'
import { ArrowUp, Share2 } from 'lucide-react'
import { event } from '../config/event'
import { portraits } from '../config/assets'
import { Candy } from '../components/decorations/Candy'
import { observeSweets } from '../components/decorations/observeSweets'
import { Portrait } from '../components/ui/Portrait'
import '../styles/closing.css'

export function Closing() {
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)

  async function share() {
    const url = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content
      || window.location.origin + window.location.pathname
    const text = document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content
    setBusy(true)
    setStatus('')
    setManual('')
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, text, url })
          return
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        setStatus('Invitation link copied.')
      } catch {
        setManual(url)
        setStatus('Select and copy the invitation link below.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <footer data-narration="closing" className="closing">
      <div className="farewell" ref={observeSweets}>
        <Candy name="heart-candy" lazy /><Candy name="magic-sparkles" lazy />
        <Portrait photo={portraits[3]} sizes="(max-width: 480px) 55vw, 240px" />
        <Candy name="heart-candy" lazy /><Candy name="magic-sparkles" lazy />
      </div>
      <h2>{event.messages.closing}</h2>
      <p>{event.messages.signature}</p>
      <button onClick={share} disabled={busy}><Share2 aria-hidden="true" size={19} /> Share Invitation</button>
      <p role="status">{status}</p>
      {manual && <input readOnly aria-label="Invitation link" value={manual}
        onFocus={e => e.target.select()} onClick={e => e.currentTarget.select()} />}
      <button onClick={() => {
        document.querySelector<HTMLElement>('article.wonderland')?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }}><ArrowUp aria-hidden="true" size={18} /> Back to Top</button>
    </footer>
  )
}
