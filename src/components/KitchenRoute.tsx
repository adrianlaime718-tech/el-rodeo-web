import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function KitchenRoute() {
  const { user } = useAuth()

  const canAccess =
    user?.role === 'admin' || user?.role === 'cocina'

  if (!canAccess) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default KitchenRoute
