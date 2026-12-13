import { Link } from 'react-router-dom'

interface QuickLink {
  title: string
  description: string
  icon: string
  path: string
}

interface QuickLinksProps {
  links: QuickLink[]
}

function QuickLinks({ links }: QuickLinksProps) {
  return (
    <section className="dashboard-panel dashboard-shortcuts">
      <div className="dashboard-panel-header">
        <div>
          <h2>Accesos rápidos</h2>
          <p>Secciones disponibles.</p>
        </div>
      </div>

      <div className="quick-links">
        {links.map((link) => (
          <Link
            to={link.path}
            className="quick-link"
            key={link.path}
          >
            <div className="quick-link-icon">
              {link.icon}
            </div>

            <div>
              <strong>{link.title}</strong>
              <span>{link.description}</span>
            </div>

            <span className="quick-link-arrow">→</span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default QuickLinks
