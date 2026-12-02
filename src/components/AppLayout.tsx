import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { clearSession, getAdminName, getRoleLabel, getUser } from '../lib/auth'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const user = getUser()
  const adminName = user?.nombre ?? getAdminName() ?? 'Administrador'
  const roleLabel = getRoleLabel()
  const initial = adminName.trim().charAt(0).toUpperCase() || 'A'

  // Cierra el menú móvil al cambiar de ruta.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  function handleLogout() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-black/5 bg-surface px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text lg:hidden"
            aria-label="Abrir menú"
          >
            <MenuIcon />
          </button>

          <p className="text-sm font-medium text-muted">Panel administrativo</p>

          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary-dark"
              >
                {initial}
              </span>
              <span className="hidden text-sm font-medium text-text sm:inline">{adminName}</span>
              <span className="hidden rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-medium text-primary-dark sm:inline">
                {roleLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-text transition-colors hover:bg-bg"
            >
              Cerrar sesión
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}
