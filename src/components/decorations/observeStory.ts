import { scroll } from 'framer-motion'

// Animate the contents only. Maps, live form controls and their containers stay still.
const parts = [
  '.keepsake > .frame', '.keepsake > p',
  '.countdown h2', '.countdown dl > div',
  '.venue-art img', '.occasion dl > div',
  '.gallery h2', '.gallery .photo-frame', '.gallery .photo-nav',
  '.rsvp > .cupcake', '.rsvp h2', '.rsvp legend',
  '.farewell', '.closing h2', '.closing .signature', '.love-divider',
  '.candy-trail > img:first-child',
].join(', ')

function reveal(scene: HTMLElement) {
  if (!scene.animate || scene.matches(':focus-within')) return []
  const targets = scene.matches('.occasion h2, .dress-code, .occasion a')
    ? [scene] : Array.from(scene.querySelectorAll<HTMLElement>(parts))
  const closing = scene.classList.contains('closing')
  return targets.map((part, index) => {
    if (closing) {
      const start = part.matches('.signature')
        ? 'translateX(-12px) rotate(-3deg)' : 'translateY(12px) scale(.96)'
      return part.animate([
        { opacity: .4, transform: start },
        { opacity: 1, transform: 'none' },
      ], {
        id: 'storybook-reveal', duration: 600, delay: index * 210,
        fill: 'backwards', easing: 'cubic-bezier(.2,.8,.25,1)',
      })
    }
    return part.animate([
      { opacity: .45, transform: part.matches('.venue-art img')
        ? `translateY(18px) rotate(${index ? 7 : -7}deg) scale(.8)` : 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], {
      id: 'storybook-reveal',
      duration: 480,
      delay: part.matches('.occasion h2, .occasion a.calendar') ? 120 : Math.min(index, 4) * 85,
      fill: 'backwards',
      easing: 'cubic-bezier(.2,.75,.25,1)',
    })
  })
}

function followScroll(scene: HTMLElement) {
  const layers = scene.querySelectorAll<HTMLElement>('[data-depth]')
  if (!layers.length) return
  const hero = scene.classList.contains('welcome')
  const stop = scroll((progress: number) => {
    layers.forEach(layer => {
      const distance = (hero ? progress : progress - .5) * Number(layer.dataset.depth)
      if (hero) layer.style.transform = `translateY(${distance}%)`
      else layer.style.translate = `0 ${distance}%`
    })
  }, { target: scene, offset: [hero ? 'start start' : 'start end', 'end start'] })
  return () => {
    stop()
    layers.forEach(layer => layer.style.removeProperty(hero ? 'transform' : 'translate'))
  }
}

// One observer per article, independent of narration and the lazy section lifecycle.
export function observeStory(article: HTMLElement) {
  if (!window.IntersectionObserver) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const seen = new WeakSet<HTMLElement>()
  const visible = new Set<HTMLElement>()
  const effects = new Map<HTMLElement, () => void>()

  function sync(scene: HTMLElement) {
    const active = visible.has(scene) && !document.hidden && !reduced.matches
    scene.toggleAttribute('data-paused', !active)
    scene.toggleAttribute('data-floating', active)
    if (!active) {
      effects.get(scene)?.()
      effects.delete(scene)
      if (reduced.matches && visible.has(scene)) seen.add(scene)
      return
    }
    if (effects.has(scene)) return
    const animations = seen.has(scene) ? [] : reveal(scene)
    seen.add(scene)
    const stop = followScroll(scene)
    const finish = () => animations.forEach(animation => animation.cancel())
    scene.addEventListener('focusin', finish)
    effects.set(scene, () => {
      scene.removeEventListener('focusin', finish)
      finish()
      stop?.()
    })
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const scene = entry.target as HTMLElement
      if (entry.isIntersecting) visible.add(scene)
      else visible.delete(scene)
      sync(scene)
    }
  })
  // A pair of event cards can span several phone screens. Reveal each group in view.
  function scenes(node: HTMLElement) {
    return node.matches('.occasions')
      ? node.querySelectorAll<HTMLElement>('.venue-art, h2, dl, .dress-code, a') : [node]
  }
  function watch() {
    for (const node of article.children) {
      if (node instanceof HTMLElement) {
        for (const scene of scenes(node)) observer.observe(scene)
      }
    }
  }
  watch()
  const additions = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (!(node instanceof HTMLElement)) continue
        for (const scene of scenes(node)) {
          observer.unobserve(scene)
          visible.delete(scene)
          sync(scene)
        }
      }
    }
    watch()
  })
  additions.observe(article, { childList: true })
  const refresh = () => visible.forEach(sync)
  document.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  return () => {
    observer.disconnect()
    additions.disconnect()
    document.removeEventListener('visibilitychange', refresh)
    reduced.removeEventListener('change', refresh)
    effects.forEach(dispose => dispose())
  }
}
