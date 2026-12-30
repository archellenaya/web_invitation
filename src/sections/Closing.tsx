import { useState } from 'react'
import { ArrowUp, Heart, Share2 } from 'lucide-react'
import { event } from '../config/event'
import { portraits } from '../config/assets'
import { Candy } from '../components/decorations/Candy'
import { Portrait } from '../components/ui/Portrait'
import '../styles/closing.css'

function selectLink(input: HTMLInputElement) {
  // WebKit can place the caret after the click handler has run.
  requestAnimationFrame(() => {
    if (document.activeElement === input) input.setSelectionRange(0, input.value.length)
  })
}

export function Closing({ guest }: { guest: string }) {
  const [status, setStatus] = useState('')
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)

  async function share() {
    if (busy) return
    const base = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content
      || window.location.origin + window.location.pathname
    const invitation = new URL(base)
    if (guest) invitation.searchParams.set('guest', guest)
    const url = invitation.href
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
    <footer id="closing" tabIndex={-1} aria-label="Closing" data-narration="closing" className="closing">
      <div className="farewell">
        <Candy name="heart-candy" lazy /><Candy name="magic-sparkles" lazy />
        <Portrait photo={portraits[3]} sizes="(max-width: 480px) 55vw, 240px" />
        <Candy name="heart-candy" lazy /><Candy name="magic-sparkles" lazy />
      </div>
      <h2>{event.messages.closing}</h2>
      <p className="signature">{event.messages.signature}</p>
      <div className="love-divider" aria-hidden="true"><Heart size={16} fill="currentColor" /></div>
      <button className="share-invitation" onClick={share} aria-disabled={busy} aria-busy={busy}><Share2 aria-hidden="true" size={19} /> Share Invitation</button>
      <p role="status">{status}</p>
      {manual && <input readOnly aria-label="Invitation link" value={manual}
        onFocus={e => selectLink(e.currentTarget)} onClick={e => selectLink(e.currentTarget)} />}
      <button className="return-top" onClick={() => {
        document.querySelector<HTMLElement>('article.wonderland')?.focus({ preventScroll: true })
        window.scrollTo(0, 0)
      }}><ArrowUp aria-hidden="true" size={18} /> Back to Top</button>
    </footer>
  )
}
