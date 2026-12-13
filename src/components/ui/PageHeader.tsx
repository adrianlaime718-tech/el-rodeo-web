import type { ReactNode } from 'react'
import './PageHeader.css'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
  variant?: 'default' | 'dashboard'
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
  variant = 'default',
}: PageHeaderProps) {
  return (
    <header className={`shared-page-header shared-page-header--${variant}`}>
      <div className="shared-page-header-content">
        <span className="shared-page-header-label">
          {eyebrow}
        </span>

        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {action && (
        <div className="shared-page-header-action">
          {action}
        </div>
      )}
    </header>
  )
}

export default PageHeader