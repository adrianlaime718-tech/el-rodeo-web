import useDashboard from './hooks/useDashboard'
import DashboardWelcome from './components/DashboardWelcome'
import DashboardStats from './components/DashboardStats'
import RecentOrders from './components/RecentOrders'
import QuickLinks from './components/QuickLinks'

import './Home.css'

interface AuthUser {
  name: string
  role: string
}

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  mesero: 'Mesero',
  cocina: 'Cocina',
  cajero: 'Cajero',
}

function Home() {

  const {
    orders,
    loading,
    error,
    pendingOrders,
    completedOrders,
    paidOrders,
    totalSales,
    recentOrders,
  } = useDashboard()

  const userData = localStorage.getItem('user')
  let user: AuthUser | null = null

  if (userData) {
    try {
      user = JSON.parse(userData)
    } catch {
      user = null
    }
  }

  const role = user?.role ?? ''

  const canSeeSales = role === 'admin' || role === 'cajero'
  const canAccessKitchen = role === 'admin' || role === 'cocina'
  const isAdmin = role === 'admin'

  const quickLinks = [
    ...(isAdmin
      ? [
          {
            title: 'Productos',
            description: 'Administra el catálogo del restaurante.',
            icon: '▦',
            path: '/productos',
          },
          {
            title: 'Categorías',
            description: 'Organiza los productos por categoría.',
            icon: '▤',
            path: '/categorias',
          },
          {
            title: 'Mesas',
            description: 'Gestiona las mesas del restaurante.',
            icon: '▥',
            path: '/mesas',
          },
          {
            title: 'Usuarios',
            description: 'Administra las cuentas del sistema.',
            icon: '♙',
            path: '/usuarios',
          },
        ]
      : []),
    {
      title: 'Pedidos',
      description:
        role === 'cajero'
          ? 'Consulta pedidos y registra pagos.'
          : 'Consulta y gestiona los pedidos.',
      icon: '▣',
      path: '/pedidos',
    },
    ...(canAccessKitchen
      ? [
          {
            title: 'Cocina',
            description: 'Consulta y actualiza los pedidos en preparación.',
            icon: '♨',
            path: '/cocina',
          },
        ]
      : []),
  ]

  return (
    <section className="page home">
      <DashboardWelcome
        userName={user?.name ?? 'Usuario'}
        roleLabel={roleLabels[role] ?? 'Sistema de gestión'}
      />

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      <div className="dashboard-section-heading">
        <div>
          <h2>Resumen general</h2>
          <p>Estado actual de los pedidos.</p>
        </div>
      </div>

      <DashboardStats
        loading={loading}
        ordersCount={orders.length}
        canSeeSales={canSeeSales}
        totalSales={totalSales}
        paidCount={paidOrders.length}
        pendingCount={pendingOrders.length}
        completedCount={completedOrders.length}
      />

      <div className="dashboard-content-grid">

        <RecentOrders
          loading={loading}
          recentOrders={recentOrders}
        />

        <QuickLinks links={quickLinks} />
      </div>
    </section>
  )
}

export default Home
