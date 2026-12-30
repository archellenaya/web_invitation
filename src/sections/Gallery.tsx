import { useRef, useState, type CSSProperties, type KeyboardEvent, type Touch, type TouchEvent } from 'react'
import { spring } from 'framer-motion'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { portraits } from '../config/assets'
import { Portrait } from '../components/ui/Portrait'

const slide = spring({ stiffness: 310, damping: 23, keyframes: [0, 1] }).toString()

export function Gallery({ paths }: { paths: string[] }) {
  const photos = paths.flatMap(path => portraits.filter(photo => photo.src === path))
  const [{ index, direction }, setPosition] = useState({ index: 0, direction: 0 })
  const [expanded, setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const touch = useRef<Touch | null>(null)
  const photo = photos[index]
  if (!photo) return null
  const multiple = photos.length > 1

  function move(step: number) {
    if (!multiple || !step) return
    setPosition(current => ({
      index: (current.index + step + photos.length) % photos.length,
      direction: Math.sign(step),
    }))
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

  function close() {
    const modal = dialog.current
    if (!modal?.open || modal.dataset.closing) return
    if (!modal.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      modal.close()
      return
    }
    modal.dataset.closing = 'true'
    const exit = modal.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }],
      { duration: 170, easing: 'ease-in', fill: 'forwards' })
    exit.onfinish = exit.oncancel = () => {
      exit.oncancel = null
      modal.close()
      delete modal.dataset.closing
      exit.cancel()
    }
  }

  const gestures = {
    onTouchStart: (e: TouchEvent) => { touch.current = e.touches.length === 1 ? e.touches[0] : null },
    onTouchEnd: swipe,
    onTouchCancel: () => { touch.current = null },
  }
  const navigation = multiple && (
    <div className="photo-nav">
      <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
      <div>
        <span aria-live="polite" aria-atomic="true">{index + 1} of {photos.length}</span>
        <div className="candy-pages" aria-hidden="true">
          {photos.map((item, i) => <i key={item.src} className={i === index ? 'current' : undefined} />)}
        </div>
      </div>
      <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
    </div>
  )

  return (
    <section data-narration="gallery" className="gallery" aria-labelledby="gallery-title" onKeyDown={keyboard}
      style={{ '--slide': slide, '--direction': direction } as CSSProperties}>
      <h2 className="banner-heading" id="gallery-title">Our Little Sweetheart</h2>
      <div className={multiple ? 'photo-stack' : undefined}>
        <button className="photo-frame" ref={opener} aria-label={'Enlarge photo: ' + photo.alt}
          {...gestures} onClick={() => {
            dialog.current?.showModal()
            setExpanded(true)
          }}>
          <Portrait key={photo.src} photo={photo} sizes="(max-width: 490px) 80vw, 380px" />
          <Expand aria-hidden="true" />
        </button>
      </div>
      {navigation}
      {multiple && (
        <div className="thumbnails" role="group" aria-label="Choose a photo">
          {photos.map((item, i) => (
            <button key={item.src} aria-label={`Photo ${i + 1}: ${item.alt}`}
              aria-current={i === index ? 'true' : undefined} onClick={() => move(i - index)}>
              <img src={item.srcSet ? item.src.replace('/images/', '/images/responsive/384-') : item.src}
                width={item.width} height={item.height} loading="lazy" alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} aria-label="Enlarged photo" onCancel={e => {
        e.preventDefault()
        close()
      }} onClose={() => {
        setExpanded(false)
        opener.current?.focus({ preventScroll: true })
      }}>
        <button aria-label="Close photo" onClick={close}><X /></button>
        {expanded && <div className="enlargement" {...gestures}>
          <Portrait key={photo.src} photo={photo} sizes="(max-width: 900px) 94vw, 900px" priority />
        </div>}
        {expanded && navigation}
      </dialog>
    </section>
  )
}
