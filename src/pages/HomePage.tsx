import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import sinkTopic from '../assets/sink-topic.webp'
import { Button } from '../components/ui/Button'
import { SearchField } from '../components/ui/SearchField'
import { StatusLabel } from '../components/ui/StatusLabel'
import { categories } from '../data/categories'
import { slowSinkDrain } from '../data/issues'
import { CategoryCard } from '../features/issues/CategoryCard'
import { exploreLink } from '../features/issues/exploreLink'
import { slowDrainPath } from '../features/slow-drain/guideContent'
import type { GuideHistoryState } from '../features/slow-drain/issueProgress'

export function HomePage() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  return (
    <div className="home-page">
      <section className="home-start" aria-labelledby="home-title">
        <h1 id="home-title">What’s happening at home?</h1>
        <p>Find a starting point for common apartment problems.</p>
        <form
          className="home-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            const queryText = query.trim()
            void navigate(queryText ? exploreLink({ q: queryText }) : exploreLink())
          }}
        >
          <SearchField
            label="Search apartment issues"
            placeholder="Search issues"
            value={query}
            onChange={setQuery}
          />
          <Button type="submit" className="home-search-submit">Search</Button>
        </form>
      </section>

      <section aria-labelledby="category-title">
        <h2 id="category-title" className="section-title">Browse by category</h2>
        <ul className="home-categories" role="list">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="featured-title">
        <h2 id="featured-title" className="section-title">Featured topic</h2>
        <Link className="card featured-card" to={slowDrainPath}
          state={{ screen: { kind: 'intro' }, trail: [], returnTo: '/' } satisfies GuideHistoryState}>
          <img src={sinkTopic} width={256} height={256} alt="" loading="lazy" />
          <div className="featured-copy">
            <StatusLabel tone="accent">Guided check</StatusLabel>
            <h3>{slowSinkDrain.title}</h3>
            <p>{slowSinkDrain.description}</p>
          </div>
        </Link>
      </section>
    </div>
  )
}
