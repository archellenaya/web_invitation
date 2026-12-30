import { inView } from 'framer-motion'

// Start the short decorative sequence when guests reach it, including lazy sections.
export function observeSweets(node: HTMLDivElement | null) {
  if (!node || !window.IntersectionObserver) return
  let visible = false
  const sync = () => node.toggleAttribute('data-floating', visible && !document.hidden)
  document.addEventListener('visibilitychange', sync)
  const disconnect = inView(node, () => {
    visible = true
    sync()
    return () => {
      visible = false
      sync()
    }
  })
  return () => {
    disconnect()
    document.removeEventListener('visibilitychange', sync)
  }
}
