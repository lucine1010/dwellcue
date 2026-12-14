import { useEffect, useRef } from 'react'
import { Outlet, matchPath, useLocation } from 'react-router'
import { mainNavigation } from '../../app/sections'
import { slowSinkDrain } from '../../data/issues'
import { slowDrainPath, trapGuidePath } from '../../features/slow-drain/guideContent'
import { AppHeader } from './AppHeader'
import { MainNavigation } from './MainNavigation'

export function AppLayout() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  const currentSection = mainNavigation.find(({ path }) => matchPath(path, pathname))
  const pageTitle = matchPath(trapGuidePath, pathname)
    ? 'Plumbing setup'
    : matchPath(slowDrainPath, pathname) ? slowSinkDrain.title : currentSection?.label

  useEffect(() => {
    document.title = `${pageTitle ?? 'Page unavailable'} · Dwellcue`

    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      window.scrollTo(0, 0)
      mainRef.current?.scrollTo(0, 0)
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [pageTitle, pathname])

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <AppHeader />
      <main id="main-content" className="app-main page-width" ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <MainNavigation />
    </div>
  )
}
