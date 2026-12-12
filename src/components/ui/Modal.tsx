import { useEffect, useId } from 'react'
import './Modal.css'

interface ModalProps {
  title: string
  eyebrow?: string
  description?: string
  maxWidth?: number
  closeDisabled?: boolean
  onClose: () => void
  children: React.ReactNode
}

function Modal({
  title,
  eyebrow,
  description,
  maxWidth = 760,
  closeDisabled = false,
  onClose,
  children,
}: ModalProps) {
  const titleId = useId()

  useEffect(() => {
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !closeDisabled) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose, closeDisabled])

  const handleOverlayClick = () => {
    if (!closeDisabled) {
      onClose()
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
    >
      <div
        className="modal"
        style={{ maxWidth }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            {eyebrow && (
              <span className="modal-eyebrow">{eyebrow}</span>
            )}

            <h2 id={titleId}>{title}</h2>

            {description && (
              <p className="modal-description">{description}</p>
            )}
          </div>

          <button
            type="button"
            className="modal-close"
            aria-label="Cerrar ventana"
            onClick={onClose}
            disabled={closeDisabled}
          >
            ×
          </button>
        </header>

        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Modal
