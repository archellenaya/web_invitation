import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { interaction } from '../../config/interaction'
import { useCandySound } from '../../hooks/useCandySound'
import '../../styles/candy-effects.css'

const Sound = createContext<ReturnType<typeof useCandySound> | null>(null)
const Activate = createContext<(target: HTMLButtonElement) => void>(() => {})
export function useCandyEffect() { return useContext(Activate) }

export function CandySoundToggle() {
  const sound = useContext(Sound)
  if (!sound?.enabled) return null
  const Icon = sound.muted ? VolumeX : Volume2
  return (
    <button type="button" className="candy-sound" aria-pressed={!sound.muted} onClick={sound.toggle}>
      <Icon size={17} aria-hidden="true" /> Candy sounds
    </button>
  )
}

const count = Math.min(16, Math.max(0, Math.floor(interaction.particleCount)))
const intensity = Math.min(1, Math.max(0, interaction.animationIntensity))
const particles = Array.from({ length: count }, (_, i) => {
  const angle = i * 2 * Math.PI / count
  const distance = (i % 2 ? 44 : 62) * intensity
  return <i key={i} style={{
    '--dx': Math.cos(angle) * distance + 'px',
    '--dy': (Math.sin(angle) * distance - 26 * intensity) + 'px',
  } as CSSProperties}>{i % 3 === 1 ? '♥' : '✦'}</i>
})

interface Burst { id: number; x: number; y: number; still: boolean }

export function CandyEffects({ children }: { children: ReactNode }) {
  const sound = useCandySound()
  const { pop } = sound
  const [burst, setBurst] = useState<Burst | null>(null)
  const bounce = useRef<Animation | null>(null)
  const sequence = useRef(0)

  const activate = useCallback((button: HTMLButtonElement) => {
    const { left, top, width, height } = button.getBoundingClientRect()
    const still = !intensity || matchMedia('(prefers-reduced-motion: reduce)').matches
    // A single shared burst and bounce keep rapid taps bounded.
    bounce.current?.cancel()
    setBurst({ id: ++sequence.current, x: left + width / 2, y: top + height / 2, still })
    pop()
    if (!still) {
      bounce.current = button.previousElementSibling?.animate?.([
        { transform: 'none' },
        { transform: `scale(${1 + .12 * intensity}) rotate(${-8 * intensity}deg)` },
        { transform: 'none' },
      ], { duration: 350, easing: 'ease-out' }) ?? null
    }
  }, [pop])

  useEffect(() => {
    if (!burst) return
    function clear() {
      bounce.current?.cancel()
      bounce.current = null
      setBurst(null)
    }
    const timer = window.setTimeout(clear, 620)
    document.addEventListener('visibilitychange', clear)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', clear)
    }
  }, [burst])
  useEffect(() => () => bounce.current?.cancel(), [])

  return (
    <Sound.Provider value={sound}>
      <Activate.Provider value={activate}>{children}</Activate.Provider>
      {burst && <div key={burst.id} aria-hidden="true" className="candy-burst"
        style={{ left: burst.x, top: burst.y }}>
        {burst.still ? <strong>✦ ♥ ✦</strong> : particles}
      </div>}
    </Sound.Provider>
  )
}
