import type { Product } from '../../../types/product'

interface ProductStatsProps {
  products: Product[]
}

function ProductStats({ products }: ProductStatsProps) {
  const total = products.length
  const available = products.filter((product) => product.is_available).length
  const unavailable = total - available

  const stats = [
    { label: 'Total de productos', value: total, icon: '▦' },
    { label: 'Disponibles', value: available, icon: '✓' },
    { label: 'No disponibles', value: unavailable, icon: '—' },
  ]

  return (
    <div className="product-stats catalog-stats">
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

export default ProductStats
