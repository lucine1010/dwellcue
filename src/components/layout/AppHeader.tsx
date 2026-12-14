import { House } from 'lucide-react'
import { Link } from 'react-router'
import { sections } from '../../app/sections'

export function AppHeader() {
  return (
    <header className="app-header">
      <div className="page-width app-header-inner">
        <Link className="brand" to={sections.home.path} aria-label="Dwellcue home">
          <span className="brand-mark">
            <House size={23} strokeWidth={2.1} aria-hidden="true" />
          </span>
          Dwellcue
        </Link>
      </div>
    </header>
  )
}
