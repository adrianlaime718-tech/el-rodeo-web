import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import Home from './features/home/Home'
import Products from './features/products/Products'
import Categories from './features/categories/Categories'
import Orders from './features/orders/Orders'
import Login from './pages/Login'
import Users from './features/users/Users'
import Tables from './features/tables/Tables'
import Kitchen from './features/kitchen/Kitchen'
import KitchenRoute from './components/KitchenRoute'
import TableOccupancyRoute from './components/TableOccupancyRoute'
import TableOccupancy from './features/table-occupancy/TableOccupancy'
import CashRegisterRoute from './components/CashRegisterRoute'
import CashRegister from './features/cash-register/CashRegister'
import { AuthProvider } from './contexts/AuthContext'
import SalesReports from './features/sales-reports/SalesReports'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/pedidos" element={<Orders />} />

              <Route element={<CashRegisterRoute />}>
                <Route path="/caja" element={<CashRegister />} />
                <Route path="/reportes" element={<SalesReports />} />
              </Route>

              <Route element={<KitchenRoute />}>
                <Route path="/cocina" element={<Kitchen />} />
              </Route>

              <Route element={<TableOccupancyRoute />}>
                <Route
                  path="/ocupacion-mesas"
                  element={<TableOccupancy />}
                />
              </Route>

              <Route element={<AdminRoute />}>
                <Route path="/productos" element={<Products />} />
                <Route path="/categorias" element={<Categories />} />
                <Route path="/usuarios" element={<Users />} />
                <Route path="/mesas" element={<Tables />} />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
