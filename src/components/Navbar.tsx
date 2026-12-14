import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Navbar2.css'

function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const isAdmin = user?.role === 'admin'

  const canAccessKitchen =
    user?.role === 'admin' || user?.role === 'cocina'

  const canAccessCashRegister =
    user?.role === 'admin' || user?.role === 'cajero'

  const roleLabels: Record<string, string> = {
    admin: 'Administrador',
    mesero: 'Mesero',
    cocina: 'Cocina',
    cajero: 'Cajero',
  }

  const roleLabel = user
    ? roleLabels[user.role] ?? user.role
    : ''

  const handleLogout = async () => {
    const token = localStorage.getItem('token')

    try {
      await fetch('http://localhost:8000/api/logout', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      })
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    } finally {
      logout()
      navigate('/login', { replace: true })
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">ER</div>

        <div className="sidebar-brand-text">
          <h1>El Rodeo</h1>
          <span>Restaurant POS</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section-title">MENÚ PRINCIPAL</span>

        <nav className="sidebar-nav">
          <NavLink to="/" end className="sidebar-link">
            <span className="sidebar-icon">⌂</span>
            <span>Inicio</span>
          </NavLink>

          <NavLink to="/pedidos" className="sidebar-link">
            <span className="sidebar-icon">▤</span>
            <span>Pedidos</span>
          </NavLink>

          {canAccessCashRegister && (
            <NavLink to="/caja" className="sidebar-link">
              <span className="sidebar-icon">▣</span>
              <span>Caja</span>
            </NavLink>
          )}

          {canAccessCashRegister && (
            <NavLink to="/reportes" className="sidebar-link">
              <span className="sidebar-icon">▤</span>
              <span>Reportes</span>
            </NavLink>
          )}

          {['admin', 'cajero', 'mesero'].includes(user?.role ?? '') && (
            <NavLink to="/ocupacion-mesas" className="sidebar-link">
              <span className="sidebar-icon">▥</span>
              <span>Ocupación de mesas</span>
            </NavLink>
          )}

          {canAccessKitchen && (
            <NavLink to="/cocina" className="sidebar-link">
              <span className="sidebar-icon">♨</span>
              <span>Cocina</span>
            </NavLink>
          )}
        </nav>
      </div>

      {isAdmin && (
        <div className="sidebar-section">
          <span className="sidebar-section-title">ADMINISTRACIÓN</span>

          <nav className="sidebar-nav">
            <NavLink to="/productos" className="sidebar-link">
              <span className="sidebar-icon">□</span>
              <span>Productos</span>
            </NavLink>

            <NavLink to="/categorias" className="sidebar-link">
              <span className="sidebar-icon">▦</span>
              <span>Categorías</span>
            </NavLink>

            <NavLink to="/mesas" className="sidebar-link">
              <span className="sidebar-icon">▥</span>
              <span>Mesas</span>
            </NavLink>

            <NavLink to="/usuarios" className="sidebar-link">
              <span className="sidebar-icon">♙</span>
              <span>Usuarios</span>
            </NavLink>
          </nav>
        </div>
      )}

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0).toUpperCase() ?? 'U'}
          </div>

          <div className="sidebar-user-info">
            <strong>{user?.name ?? 'Usuario'}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <span className="sidebar-icon">↪</span>
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}

export default Navbar
