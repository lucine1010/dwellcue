import { Bell, Bookmark, Compass, House } from 'lucide-react'

export const sections = {
  home: { path: '/', label: 'Home', icon: House },
  explore: { path: '/explore', label: 'Explore', icon: Compass },
  updates: { path: '/updates', label: 'Updates', icon: Bell },
  saved: { path: '/saved', label: 'Saved', icon: Bookmark },
} as const

export const mainNavigation = Object.values(sections)
