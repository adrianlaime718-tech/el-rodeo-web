import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function TableOccupancyRoute() {
  const { user } = useAuth()

  const allowedRoles = ['admin', 'cajero', 'mesero']
  const canAccess = user && allowedRoles.includes(user.role)

  if (!canAccess) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default TableOccupancyRoute
