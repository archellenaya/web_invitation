import { useEffect, useRef } from 'react'

const decorations = [
  '.progress-sparkles', '.loading-lollipop', '.loading-sparkle',
  '.candy', '.mail', '.seal', '.seal svg', '.glints i', '.ribbon', '.banner-heading',
  '.read-on svg', '.love-divider svg', '.flame', '.sugar-thread',
].join(', ')

// One observer for the entire invitation, including lazy sections.
export function useDecorationMotion() {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const container = root.current
    if (!container || !window.IntersectionObserver) return
    const visible = new Set<Element>()
    const sync = (node: Element) =>
      node.toggleAttribute('data-moving', visible.has(node) && !document.hidden)
    const refresh = () => visible.forEach(sync)
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && container.contains(target)) visible.add(target)
        else visible.delete(target)
        sync(target)
      }
    })

    function register(node: Element) {
      if (node.matches('.magic-sparkles, .glints i')) {
        const style = (node as HTMLElement).style
        style.setProperty('--period', 1 + Math.random() * 1.3 + 's')
        style.setProperty('--phase', -Math.random() * 2 + 's')
      }
      observer.observe(node)
    }
    function unregister(node: Element) {
      observer.unobserve(node)
      visible.delete(node)
      sync(node)
    }
    function visit(node: Node, action: (element: Element) => void) {
      if (!(node instanceof Element)) return
      if (node.matches(decorations)) action(node)
      node.querySelectorAll(decorations).forEach(action)
    }
    visit(container, register)
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => visit(node, unregister))
        record.addedNodes.forEach(node => visit(node, register))
      }
    })
    changes.observe(container, { childList: true, subtree: true })
    document.addEventListener('visibilitychange', refresh)
    return () => {
      changes.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return root
}
