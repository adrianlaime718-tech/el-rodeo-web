import { useEffect, useId, useRef, type ReactNode } from 'react'
import './Drawer.css'

interface DrawerProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
}

function Drawer({
  open,
  onClose,
  title,
  children,
  className = '',
}: DrawerProps) {
  const titleId = useId()
  const drawerRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    const drawer = drawerRef.current
    if (!drawer) return

    const previousActiveElement = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow

    const updateBodyScroll = () => {
      document.body.style.overflow =
        window.innerWidth <= 900 ? 'hidden' : previousOverflow
    }

    const getFocusableElements = () => {
      return Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(
        (element) =>
          element.getAttribute('aria-hidden') !== 'true' &&
          element.getClientRects().length > 0,
      )
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }

      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()

      if (focusableElements.length === 0) {
        event.preventDefault()
        drawer.focus()
        return
      }

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    updateBodyScroll()
    closeButtonRef.current?.focus()

    window.addEventListener('resize', updateBodyScroll)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('resize', updateBodyScroll)
      window.removeEventListener('keydown', handleKeyDown)

      previousActiveElement?.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <>
      <button
        type="button"
        className="shared-drawer-backdrop"
        onClick={onClose}
        aria-label="Cerrar panel"
        tabIndex={-1}
      />

      <aside
        ref={drawerRef}
        className={`shared-drawer ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="shared-drawer-header">
          <h2 id={titleId}>{title}</h2>

          <button
            ref={closeButtonRef}
            type="button"
            className="shared-drawer-close"
            onClick={onClose}
            aria-label="Cerrar panel"
          >
            ×
          </button>
        </header>

        <div className="shared-drawer-content">
          {children}
        </div>
      </aside>
    </>
  )
}

export default Drawer
