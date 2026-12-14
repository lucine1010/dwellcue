import { categories, type CategoryId } from '../../data/categories'
import { issues } from '../../data/issues'
import { normalizeSearchText } from '../../utils/searchText'

export function filterIssues(query: string, categoryId: CategoryId | null) {
  const terms = normalizeSearchText(query).split(' ').filter(Boolean)

  return issues.filter((issue) => {
    if (categoryId && issue.category !== categoryId) return false
    if (!terms.length) return true

    const category = categories.find(({ id }) => id === issue.category)
    const text = normalizeSearchText(
      [issue.title, issue.description, issue.keywords, category?.title].join(' '),
    )

    return terms.every((term) => text.includes(term))
  })
}
