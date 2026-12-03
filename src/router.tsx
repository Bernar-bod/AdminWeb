import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { clearSession, isAuthenticated, isStaff } from './lib/auth'
import DashboardPage from './pages/DashboardPage'
import InventoryPage from './pages/InventoryPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import OrdersPage from './pages/OrdersPage'
import ProductsPage from './pages/ProductsPage'
import ReportsPage from './pages/ReportsPage'
import UsersPage from './pages/UsersPage'

/** Envuelve las rutas privadas: sin sesión válida redirige a /login. */
function ProtectedRoute() {
  const location = useLocation()

  if (!isAuthenticated() || !isStaff()) {
    // Una cuenta de cliente no debe conservar una sesión en el panel.
    if (isAuthenticated()) {
      clearSession()
    }
    const returnTo = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ returnTo }} />
  }

  return <Outlet />
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'productos', element: <ProductsPage /> },
          { path: 'inventario', element: <InventoryPage /> },
          { path: 'pedidos', element: <OrdersPage /> },
          { path: 'reportes', element: <ReportsPage /> },
          { path: 'usuarios', element: <UsersPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
