import { CATEGORIES, type Category } from '../types'
import Icon, { type IconName } from './Icon'

export const CATEGORY_INFO: Record<Category, { icon: IconName; description: string }> = {
  'Influencer Marketing': { icon: 'users', description: 'Creator partnerships' },
  'Digital Marketing': { icon: 'megaphone', description: 'Campaigns and growth' },
  'Web Development': { icon: 'code', description: 'Websites and web apps' },
  'Graphic Design': { icon: 'design', description: 'Brand and visual assets' },
  'General Business': { icon: 'folder', description: 'Business projects' },
}

interface Props {
  category: Category
  onCategory: (category: Category) => void
}

export default function Categories({ category, onCategory }: Props) {
  return (
    <fieldset className="category-group">
      <legend className="section-heading">Project category</legend>
      <div className="category-grid">
        {CATEGORIES.map((option) => {
          const { icon, description } = CATEGORY_INFO[option]
          return (
            <label className="category-option" key={option}>
              <input type="radio" className="sr-only" name="overview-category" value={option} checked={category === option} onChange={() => onCategory(option)} />
              <span className="category-card">
                <span className="category-card-top"><span className="icon-tile"><Icon name={icon} /></span><span className="category-indicator" aria-hidden="true"><Icon name="check" /></span></span>
                <span className="category-name">{option}</span>
                <span className="category-description">{description}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
