import { useRef, useState, type KeyboardEvent, type Touch, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { portraits } from '../config/assets'
import { Portrait } from '../components/ui/Portrait'

export function Gallery({ paths }: { paths: string[] }) {
  const photos = paths.flatMap(path => portraits.filter(photo => photo.src === path))
  const [index, setIndex] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const touch = useRef<Touch | null>(null)
  const photo = photos[index]
  if (!photo) return null

  function move(step: number) {
    setIndex(current => (current + step + photos.length) % photos.length)
  }

  function keyboard(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  function swipe(e: TouchEvent) {
    const first = touch.current
    touch.current = null
    if (!first) return
    const last = e.changedTouches[0]
    const dx = last.clientX - first.clientX
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(last.clientY - first.clientY)) {
      move(dx < 0 ? 1 : -1)
    }
  }

  const gestures = {
    onTouchStart: (e: TouchEvent) => { touch.current = e.touches.length === 1 ? e.touches[0] : null },
    onTouchEnd: swipe,
    onTouchCancel: () => { touch.current = null },
  }
  const navigation = photos.length > 1 && (
    <div className="photo-nav">
      <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
      <span aria-live="polite" aria-atomic="true">{index + 1} of {photos.length}</span>
      <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
    </div>
  )

  return (
    <section data-narration="gallery" className="gallery" aria-labelledby="gallery-title" onKeyDown={keyboard}>
      <h2 className="banner-heading" id="gallery-title">Our Little Sweetheart</h2>
      <button className="photo-frame" ref={opener} aria-label={'Enlarge photo: ' + photo.alt}
        {...gestures} onClick={() => {
          dialog.current?.showModal()
          setExpanded(true)
        }}>
        <Portrait key={photo.src} photo={photo} sizes="(max-width: 490px) 80vw, 380px" />
        <Expand aria-hidden="true" />
      </button>
      {navigation}
      <dialog ref={dialog} aria-label="Enlarged photo" onClose={() => {
        setExpanded(false)
        opener.current?.focus({ preventScroll: true })
      }}>
        <button aria-label="Close photo" onClick={() => dialog.current?.close()}><X /></button>
        {expanded && <div {...gestures}>
          <Portrait key={photo.src} photo={photo} sizes="(max-width: 900px) 94vw, 900px" priority />
        </div>}
        {expanded && navigation}
      </dialog>
    </section>
  )
}
