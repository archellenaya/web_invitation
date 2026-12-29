import { useRef, useState } from 'react'
import { event } from '../../config/event'
import type { guestCounts } from '../../utils/rsvp'

interface Props {
  counts: ReturnType<typeof guestCounts>
  deadline: number
  onExpire: () => void
}

export function DirectReply({ counts, deadline, onExpire }: Props) {
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [result, setResult] = useState<{ reply: string; message: string } | null>(null)
  const preview = useRef<HTMLTextAreaElement>(null)
  // Keep the draft in memory while a guest edits counts or switches attendance.
  if (!counts) return null
  const reply = [
    'RSVP for ' + event.celebrant + ' — ' + name.trim(),
    counts.total ? 'Yes, we can attend!' : 'Sorry, we can’t attend.',
    'Adults: ' + counts.adults + ' · Children: ' + counts.children + ' · Total: ' + counts.total,
    note.trim(),
  ].filter(Boolean).join('\n')

  async function copy() {
    if (Date.now() >= deadline) return onExpire()
    try {
      await navigator.clipboard.writeText(reply)
      setResult({ reply, message: 'Copied. Paste and send it in your private chat with the family.' })
    } catch {
      preview.current?.focus()
      preview.current?.select()
      setResult({ reply, message: 'Copy the selected text manually and send it privately to the family.' })
    }
  }

  return (
    <div className="direct-reply">
      <p>Google Forms can’t record this guest count. Copy your reply and send it privately to the family. Nothing is sent automatically.</p>
      <label>Guest or family name
        <input required maxLength={100} value={name} onChange={e => setName(e.target.value)} />
      </label>
      <label>Message for Aria (optional)
        <textarea rows={2} maxLength={500} value={note} onChange={e => setNote(e.target.value)} />
      </label>
      {name.trim() && <label>Reply preview
        <textarea ref={preview} readOnly rows={5} value={reply} />
      </label>}
      <button disabled={!name.trim()} onClick={copy}>Copy RSVP</button>
      <p role="status">{result?.reply === reply ? result.message : ''}</p>
    </div>
  )
}
