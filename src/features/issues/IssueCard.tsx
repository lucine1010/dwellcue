import { useLocation } from 'react-router'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { StatusLabel } from '../../components/ui/StatusLabel'
import { categories } from '../../data/categories'
import type { Issue } from '../../data/issues'
import type { GuideHistoryState } from '../slow-drain/issueProgress'
import { CategoryIcon } from './CategoryIcon'

export function IssueCard({ issue }: { issue: Issue }) {
  const { pathname, search } = useLocation()
  const category = categories.find(({ id }) => id === issue.category)

  return (
    <Card className="issue-card">
      <div className="issue-card-top">
        <CategoryIcon category={issue.category} />
        <StatusLabel tone={issue.guidePath ? 'accent' : 'neutral'}>
          {issue.guidePath ? 'Guided check' : 'Planned'}
        </StatusLabel>
      </div>
      <p className="issue-category">{category?.title}</p>
      <h2>{issue.title}</h2>
      <p className="issue-description">{issue.description}</p>
      {issue.guidePath && (
        <ButtonLink className="guide-entry" to={issue.guidePath}
          state={{ screen: { kind: 'intro' }, trail: [], returnTo: pathname + search } satisfies GuideHistoryState}>
          Open guided check
        </ButtonLink>
      )}
    </Card>
  )
}
