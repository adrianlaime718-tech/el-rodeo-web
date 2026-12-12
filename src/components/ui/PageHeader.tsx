import type { ReactNode } from 'react'
import './PageHeader.css'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <header className="shared-page-header">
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