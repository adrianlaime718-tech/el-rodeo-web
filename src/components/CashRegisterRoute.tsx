import { Navigate, Outlet } from 'react-router-dom'

function CashRegisterRoute() {
  const userData = localStorage.getItem('user')

  if (!userData) {
    return <Navigate to="/login" replace />
  }

  try {
    const user: { role?: string } = JSON.parse(userData)

    const allowedRoles = ['admin', 'cajero']

    if (
      !user ||
      typeof user.role !== 'string' ||
      !allowedRoles.includes(user.role)
    ) {
      return <Navigate to="/" replace />
    }

    return <Outlet />
  } catch {
    localStorage.removeItem('user')
    localStorage.removeItem('token')

    return <Navigate to="/login" replace />
  }
}

export default CashRegisterRoute
