import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function ProtectedRoute() {
  const { user, loading, error, refreshUser } = useAuth()

  if (loading) {
    return <p>Verificando sesión...</p>
  }

  if (!user) {
    if (error) {
      return (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              refreshUser().catch(() => {})
            }}
          >
            Reintentar
          </button>
        </div>
      )
    }

    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
