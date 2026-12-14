import { Route, Routes } from 'react-router'
import { AppLayout } from '../components/layout/AppLayout'
import { SlowDrainGuide } from '../features/slow-drain/SlowDrainGuide'
import { slowDrainPath, trapGuidePath } from '../features/slow-drain/guideContent'
import { ExplorePage } from '../pages/ExplorePage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { SavedPage } from '../pages/SavedPage'
import { UpdatesPage } from '../pages/UpdatesPage'
import { sections } from './sections'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path={sections.explore.path} element={<ExplorePage />} />
        <Route path={slowDrainPath} element={<SlowDrainGuide />} />
        <Route path={trapGuidePath} element={<SlowDrainGuide />} />
        <Route path={sections.updates.path} element={<UpdatesPage />} />
        <Route path={sections.saved.path} element={<SavedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
