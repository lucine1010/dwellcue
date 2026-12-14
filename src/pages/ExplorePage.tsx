import { SearchX } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { SearchField } from '../components/ui/SearchField'
import { categories } from '../data/categories'
import { IssueCard } from '../features/issues/IssueCard'
import { filterIssues } from '../features/issues/filterIssues'

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const categoryId = categories.find(({ id }) => id === searchParams.get('category'))?.id ?? null
  const results = filterIssues(query, categoryId)

  function setFilter(key: 'q' | 'category', value: string) {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: key === 'q' },
    )
  }

  return (
    <>
      <PageHeader
        title="Explore common issues"
        description="Browse apartment problems by category or search for what you’re noticing."
      />
      <div className="explore-filters">
        <SearchField
          label="Search sample topics"
          placeholder="Search issues, e.g. slow drain"
          value={query}
          onChange={(value) => setFilter('q', value)}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <Button variant="filter" aria-pressed={categoryId === null} onClick={() => setFilter('category', '')}>
            All topics
          </Button>
          {categories.map((category) => (
            <Button
              variant="filter"
              key={category.id}
              aria-pressed={categoryId === category.id}
              onClick={() => setFilter('category', category.id)}
            >
              {category.title}
            </Button>
          ))}
        </div>
      </div>

      <p className="result-count" role="status">
        {results.length} {results.length === 1 ? 'topic' : 'topics'}
      </p>
      {results.length ? (
        <div className="grid grid-cols-1 gap-3">
          {results.map((issue) => <IssueCard issue={issue} key={issue.id} />)}
        </div>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No matching topics"
          description="Try a different word or clear your filters to see all topics."
        >
          <Button variant="secondary" onClick={() => setSearchParams({})}>Clear filters</Button>
        </EmptyState>
      )}
    </>
  )
}
