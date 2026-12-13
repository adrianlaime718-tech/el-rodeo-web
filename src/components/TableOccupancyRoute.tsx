import { Navigate, Outlet } from 'react-router-dom'

function TableOccupancyRoute() {
  const userData = localStorage.getItem('user')

  if (!userData) {
    return <Navigate to="/login" replace />
  }

  try {
    const user: { role?: string } = JSON.parse(userData)

    const allowedRoles = ['admin', 'cajero', 'mesero']

    if (!user || typeof user.role !== 'string' || !allowedRoles.includes(user.role)) {
      return <Navigate to="/" replace />
    }
  } catch {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default TableOccupancyRoute
