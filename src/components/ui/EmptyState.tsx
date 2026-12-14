import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from './Card'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <Card className="empty-state">
      <span className="empty-state-icon"><Icon size={27} strokeWidth={1.75} aria-hidden="true" /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {children && <div className="empty-state-actions">{children}</div>}
    </Card>
  )
}
