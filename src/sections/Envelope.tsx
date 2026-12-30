import { inView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Heart, MailOpen } from 'lucide-react'
import { Candy } from '../components/decorations/Candy'
import { event } from '../config/event'
import '../styles/envelope.css'

interface Props {
  onEnter: () => void
  onOpenGesture?: () => void
}

export function Envelope({ onEnter, onOpenGesture }: Props) {
  const scene = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const [hidden, setHidden] = useState(document.hidden)
  useEffect(() => {
    const element = scene.current
    if (!element || !window.IntersectionObserver) return
    return inView(element, () => {
      setVisible(true)
      return () => setVisible(false)
    })
  }, [])

  useEffect(() => {
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  const started = useRef(false)
  const finished = useRef(false)
  const [opening, setOpening] = useState(false)

  function finish() {
    if (finished.current) return
    finished.current = true
    onEnter()
  }

  function open(skip: boolean) {
    if (started.current) {
      if (skip) finish()
      return
    }
    started.current = true
    // Keep the audio request in the original user activation.
    onOpenGesture?.()
    const stage = scene.current
    if (skip || !stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
      return
    }
    setOpening(true)
    stage.classList.add('opening')
    try {
      // Only the final scene fade controls entry. Decorative motion runs independently.
      const fade = stage.getAnimations().find(animation =>
        'animationName' in animation && animation.animationName === 'handoff')
      if (!fade) return finish()
      const timeout = window.setTimeout(finish, 3000)
      const done = () => {
        window.clearTimeout(timeout)
        finish()
      }
      fade.finished.then(done, done)
    } catch {
      finish()
    }
  }

  return (
    <div className="entrance">
      <div className="scene" ref={scene} data-paused={!visible || hidden || opening}>
        <header>
          <p>{event.messages.envelope}</p>
          <h1>{event.celebrant}</h1>
        </header>
        <div className="mail" aria-hidden="true">
          <Candy name="candy-cane" />
          <Candy name="lollipop" />
          <div className="glints"><i /><i /><i /><i /></div>
          <div className="paper">
            <Candy name="rainbow" />
            <strong>{event.celebrant}</strong>
            <span>{event.title}</span>
          </div>
          <div className="pocket" />
          <div className="flap">
            <svg viewBox="0 0 400 160" preserveAspectRatio="none">
              <path d="M0 0 H400 L214 149 Q200 160 186 149Z" fill="#fff1f7" />
              <path d="M0 0 H400 L214 142 Q200 153 186 142Z" fill="#ffbedc" />
              <path d="M14 3 L190 135 Q200 143 210 135 L386 3" stroke="#fff" strokeWidth="3" strokeDasharray="6 5" fill="none" />
            </svg>
          </div>
          <div className="seal"><Heart fill="currentColor" /></div>
          <div className="burst">
            {Array.from({ length: 24 }, (_, i) => (
              <i key={i} style={{
                rotate: i * 15 + 'deg',
                animationDelay: 1.04 + (i % 5) * .045 + 's',
              }}>{i % 3 === 0 && '✦'}</i>
            ))}
          </div>
        </div>
      </div>
      <button className="open" aria-disabled={opening} onClick={() => open(false)}>
        <MailOpen size={20} aria-hidden="true" /> Open Invitation
      </button>
      <button className="skip" onClick={() => open(true)}>Skip animation</button>
    </div>
  )
}
