import { useLocation } from 'react-router-dom'
import './AppHeader.css'

const pageTitles: Record<string, string> = {
  '/': 'Panel principal',
  '/pedidos': 'Gestión de pedidos',
  '/cocina': 'Panel de cocina',
  '/productos': 'Productos',
  '/categorias': 'Categorías',
  '/mesas': 'Mesas',
  '/usuarios': 'Usuarios',
}

function AppHeader() {
  const location = useLocation()

  const title = pageTitles[location.pathname] ?? 'El Rodeo'

  return (
    <header className="app-header">
      <div className="app-header-title">
        <span>EL RODEO / SISTEMA DE GESTIÓN</span>
        <h2>{title}</h2>
      </div>

      <div className="app-header-status">
        <span className="app-status-dot" />
        Sistema operativo
      </div>
    </header>
  )
}

export default AppHeader