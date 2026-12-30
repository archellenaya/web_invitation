import { useEffect, useState, type RefObject } from 'react'
import type { NarrationHandle } from '../components/ui/Narration'
import { heroPhoto, heroSizes, type decorations } from '../config/assets'
import { interaction } from '../config/interaction'

type Task = (signal: AbortSignal) => Promise<unknown>

const openingArt: (typeof decorations)[number][] = [
  'lollipop', 'candy-cane', 'rainbow', 'cotton-candy-cloud', 'balloons',
  'candy-castle', 'candy-hills', 'magic-sparkles',
]

function waitForAsset(asset: EventTarget, event: string, signal: AbortSignal) {
  return new Promise<void>(resolve => {
    function done() {
      asset.removeEventListener(event, done)
      asset.removeEventListener('error', done)
      signal.removeEventListener('abort', done)
      resolve()
    }
    asset.addEventListener(event, done)
    asset.addEventListener('error', done)
    signal.addEventListener('abort', done)
  })
}

function imageTask(src: string, srcSet?: string, sizes?: string): Task {
  return signal => {
    const image = new Image()
    if (sizes) image.sizes = sizes
    if (srcSet) image.srcset = srcSet
    image.src = src
    if (image.decode) return image.decode()
    return image.complete ? Promise.resolve() : waitForAsset(image, 'load', signal)
  }
}

function openingTasks(narration: RefObject<NarrationHandle | null>): Task[] {
  const images = new Set([
    '/images/backgrounds/candyland-background.webp',
    ...openingArt.map(name => '/images/decorations/' + name + '.webp'),
  ])
  const tasks: Task[] = [
    ...Array.from(images, src => imageTask(src)),
    imageTask(heroPhoto.src, heroPhoto.srcSet, heroSizes),
    async signal => {
      const voice = narration.current?.preloadOpening()
      if (voice && !voice.error && voice.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
        await waitForAsset(voice, 'loadeddata', signal)
      }
    },
  ]
  // These two faces already have preload links in index.html.
  if (document.fonts?.load) {
    for (const font of ['400 1em "Berkshire Swash"', '600 1em Nunito']) {
      tasks.push(() => document.fonts.load(font))
    }
  }
  return tasks
}

export function useEssentialAssets(narration: RefObject<NarrationHandle | null>) {
  const [tasks] = useState(() => interaction.enableLoadingScreen ? openingTasks(narration) : [])
  const total = tasks.length
  const [completed, setCompleted] = useState(0)
  const [timedOut, setTimedOut] = useState(false)

  useEffect(() => {
    if (!total) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(() => {
      controller.abort()
      setTimedOut(true)
    }, Math.max(0, interaction.loadingTimeout))

    let settled = 0
    function complete() {
      if (signal.aborted) return
      setCompleted(++settled)
      if (settled === total) window.clearTimeout(timer)
    }
    // Skip the discarded Strict Mode effect, and handle synchronous failures too.
    for (const task of tasks) {
      void Promise.resolve().then(() => signal.aborted ? undefined : task(signal)).then(complete, complete)
    }
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [tasks, total])

  return { completed, total, ready: timedOut || completed === total }
}
