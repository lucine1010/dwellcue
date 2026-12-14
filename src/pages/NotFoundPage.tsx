import { MapPinOff } from 'lucide-react'
import { sections } from '../app/sections'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page unavailable" />
      <EmptyState
        icon={MapPinOff}
        title="This page couldn’t be found"
        description="Go to Home to browse the available sections."
      >
        <ButtonLink variant="secondary" to={sections.home.path}>Go to Home</ButtonLink>
      </EmptyState>
    </>
  )
}
