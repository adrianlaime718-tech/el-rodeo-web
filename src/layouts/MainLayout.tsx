import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'

import './MainLayout.css'

function MainLayout() {
  return (
    <div className="app-layout">
      <Navbar />

      <div className="app-main">

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default MainLayout