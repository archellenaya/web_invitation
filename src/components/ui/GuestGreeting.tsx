import type { CSSProperties } from 'react'
import { interaction } from '../../config/interaction'
import { event } from '../../config/event'
import '../../styles/greeting.css'

interface Props {
  guest: string
  section: 'envelope' | 'welcome'
}

export function GuestGreeting({ guest, section }: Props) {
  const message = event.messages[section]
  if (!guest) return <p>{message}</p>

  const intensity = Math.min(1, Math.max(0, interaction.animationIntensity))
  return (
    <p className="guest-greeting" style={{ '--greeting-lift': intensity * 8 + 'px' } as CSSProperties}
      data-animate={intensity > 0 || undefined}>
      <span>{section === 'envelope' ? 'Dear' : 'Hello,'} <bdi>{guest}</bdi>{section === 'envelope' ? ',' : '!'}</span>{' '}
      <span>{section === 'envelope' ? 'a sweet invitation awaits you!' : message}</span>
    </p>
  )
}
