import { NavLink } from 'react-router'
import { mainNavigation, sections } from '../../app/sections'

export function MainNavigation() {
  return (
    <nav className="main-navigation" aria-label="Main navigation">
      <ul className="navigation-list">
        {mainNavigation.map(({ path, label, icon: Icon }) => (
          <li key={path}>
            <NavLink to={path} end={path !== sections.explore.path} className="navigation-link">
              <span className="navigation-icon">
                <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              </span>
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
