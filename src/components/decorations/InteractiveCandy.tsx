import type { ReactNode } from 'react'
import { useCandyEffect } from './CandyEffects'

interface Props {
  name: string
  className: string
  depth?: number
  children: ReactNode
}

export function InteractiveCandy({ name, className, depth, children }: Props) {
  const activate = useCandyEffect()
  return (
    <span className={className} data-depth={depth}>
      {children}
      <button type="button" className="candy-hit" aria-label={'Pop ' + name.replaceAll('-', ' ')}
        onClick={event => activate(event.currentTarget)} />
    </span>
  )
}
