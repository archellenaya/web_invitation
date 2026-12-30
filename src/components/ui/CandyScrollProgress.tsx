import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { List, X } from 'lucide-react'
import { interaction } from '../../config/interaction'
import '../../styles/scroll-progress.css'

const sections = [
  ['welcome', 'Welcome'], ['invitation', 'Invitation'], ['countdown', 'Countdown'],
  ['event-details', 'Event details'], ['gallery', 'Gallery'], ['rsvp', 'RSVP'], ['closing', 'Closing'],
] as const

type Section = typeof sections[number]
const { enableScrollProgress: showTrack, enableSectionNavigation: showLinks } = interaction

export function CandyScrollProgress() {
  if (!showTrack && !showLinks) return null
  return <ProgressRail />
}

function ProgressRail() {
  const rail = useRef<HTMLDivElement>(null)
  const meter = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [links, setLinks] = useState<Section[]>([])
  const [active, setActive] = useState<string>('welcome')
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const article = document.querySelector('article.wonderland')
    if (!article) return
    const root = document.documentElement
    let frame = 0
    let dirty = true
    let viewport = 0
    let range = 0
    let previous = ''
    let percent = -1
    let targets: HTMLElement[] = []
    let bounds: { id: string; top: number; bottom: number }[] = []

    function update() {
      frame = 0
      const y = window.scrollY
      if (dirty) {
        viewport = root.clientHeight
        range = Math.max(0, root.scrollHeight - viewport)
        bounds = targets.map(target => {
          const rect = target.getBoundingClientRect()
          return { id: target.id, top: rect.top + y, bottom: rect.bottom + y }
        })
        dirty = false
      }

      const progress = range ? Math.min(1, Math.max(0, y / range)) : 0
      if (meter.current) {
        meter.current.style.setProperty('--travel', progress * 100 + '%')
        const value = Math.round(progress * 100)
        if (value !== percent) {
          meter.current.setAttribute('aria-valuenow', String(value))
          percent = value
        }
      }

      // Choose the nearest section to the reading line, including gaps between cards.
      if (!bounds.length) return
      const line = y + viewport / 2
      const distance = (item: typeof bounds[number]) => Math.max(item.top - line, line - item.bottom, 0)
      const current = progress === 0 ? bounds[0] : progress === 1 ? bounds[bounds.length - 1]
        : bounds.reduce((best, item) => distance(item) < distance(best) ? item : best)
      if (current.id !== previous) {
        previous = current.id
        setActive(current.id)
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function measure() {
      dirty = true
      schedule()
    }

    const resize = window.ResizeObserver ? new ResizeObserver(measure) : null
    function discover() {
      resize?.disconnect()
      if (article) resize?.observe(article)
      if (showLinks) {
        targets = []
        const mounted = sections.filter(([id]) => {
          const target = document.getElementById(id)
          if (!target) return false
          targets.push(target)
          resize?.observe(target)
          return true
        })
        setLinks(mounted)
      }
      measure()
    }
    // Suspense replaces the placeholder with the optional gallery, RSVP and closing.
    const changes = new MutationObserver(discover)
    changes.observe(article, { childList: true })
    discover()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      changes.disconnect()
      resize?.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (!expanded) return
    function outside(event: Event) {
      if (!rail.current?.contains(event.target as Node)) setExpanded(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setExpanded(false)
        toggle.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [expanded])

  function jump(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    setExpanded(false)
    const rect = target.getBoundingClientRect()
    const gap = Math.max(12, (document.documentElement.clientHeight - rect.height) / 2)
    const top = id === 'welcome' ? 0 : id === 'closing' ? document.documentElement.scrollHeight
      : window.scrollY + rect.top - gap
    target.focus({ preventScroll: true })
    window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <div ref={rail} className="candy-rail">
      {showTrack && (
        <div className="scroll-meter" ref={meter} role="progressbar" aria-label="Invitation progress"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
          <div className="scroll-rider" aria-hidden="true">
            <img src="/images/decorations/lollipop.webp" width={36} height={36} alt="" />
            <span className="progress-sparkles">✦</span>
          </div>
        </div>
      )}
      {showLinks && links.length > 0 && <>
        <button type="button" ref={toggle} className="section-toggle" aria-expanded={expanded}
          aria-controls="section-links" aria-label={expanded ? 'Close section navigation' : 'Jump to section'}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? <X size={19} /> : <List size={19} />}
        </button>
        <nav id="section-links" className="section-links" aria-label="Invitation sections">
          {links.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
              onClick={event => jump(event, id)}>
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </>}
    </div>
  )
}
