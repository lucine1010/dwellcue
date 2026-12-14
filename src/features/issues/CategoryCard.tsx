import { Link } from 'react-router'
import appliancePhoto from '../../assets/appliances.webp'
import electricalPhoto from '../../assets/electrical.webp'
import windowPhoto from '../../assets/doors-windows.webp'
import plumbingPhoto from '../../assets/plumbing.webp'
import type { categories } from '../../data/categories'
import { CategoryIcon } from './CategoryIcon'
import { exploreLink } from './exploreLink'

type Category = (typeof categories)[number]

const categoryPhotos: Record<Category['id'], string> = {
  plumbing: plumbingPhoto,
  electrical: electricalPhoto,
  appliances: appliancePhoto,
  'doors-windows': windowPhoto,
}

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link className="card category-card" to={exploreLink({ category: category.id })}>
      <div className="category-visual">
        <img src={categoryPhotos[category.id]} width={560} height={372} alt="" />
        <CategoryIcon category={category.id} size={19} />
      </div>
      <div className="category-copy">
        <span className="category-title">{category.title}</span>
        <span className="category-description">{category.description}</span>
      </div>
    </Link>
  )
}
