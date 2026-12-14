import { Blinds, Droplets, Refrigerator, Zap } from 'lucide-react'
import type { CategoryId } from '../../data/categories'

const categoryIcons = {
  plumbing: Droplets,
  electrical: Zap,
  appliances: Refrigerator,
  'doors-windows': Blinds,
}

export function CategoryIcon({ category, size = 24 }: { category: CategoryId; size?: number }) {
  const Icon = categoryIcons[category]

  return (
    <span className={`category-icon category-icon--${category}`}>
      <Icon size={size} strokeWidth={1.75} aria-hidden="true" />
    </span>
  )
}
