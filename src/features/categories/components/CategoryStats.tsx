import type { Category } from '../../../types/category'

interface CategoryStatsProps {
  categories: Category[]
}

function CategoryStats({ categories }: CategoryStatsProps) {
  const total = categories.length
  const active = categories.filter((category) => category.is_active).length
  const inactive = total - active

  const stats = [
    { label: 'Total de categorías', value: total, icon: '▦' },
    { label: 'Categorías activas', value: active, icon: '✓' },
    { label: 'Categorías inactivas', value: inactive, icon: '—' },
  ]

  return (
    <div className="category-stats catalog-stats">
      {stats.map((stat) => (
        <article className="catalog-stat-card" key={stat.label}>
          <div className="catalog-stat-icon">{stat.icon}</div>
          <div>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        </article>
      ))}
    </div>
  )
}

export default CategoryStats
