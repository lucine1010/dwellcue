import type { ReactNode } from 'react'

type StatusLabelProps = {
  tone?: 'accent' | 'neutral'
  children: ReactNode
}

export function StatusLabel({ tone = 'neutral', children }: StatusLabelProps) {
  return <span className={`status-label status-label--${tone}`}>{children}</span>
}
