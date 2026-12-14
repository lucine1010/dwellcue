import { sections } from '../../app/sections'
import type { CategoryId } from '../../data/categories'

export function exploreLink(filters: { q?: string; category?: CategoryId } = {}) {
  const search = new URLSearchParams(filters).toString()
  return search ? `${sections.explore.path}?${search}` : sections.explore.path
}
