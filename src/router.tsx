import { createBrowserRouter, Navigate, Outlet, useLocation } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { isAuthenticated } from './lib/auth'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductsPage from './pages/ProductsPage'

/** Envuelve las rutas privadas: sin token redirige a /login guardando el destino. */
function ProtectedRoute() {
  const location = useLocation()

  if (!isAuthenticated()) {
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
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
