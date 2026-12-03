import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { getUser } from '../lib/auth'
import BrandLogo from './BrandLogo'

type NavItem = {
  label: string
  to?: string
  icon: ReactNode
  disabled?: boolean
  adminOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Inicio', to: '/', icon: <HomeIcon /> },
  { label: 'Productos', to: '/productos', icon: <BoxIcon /> },
  { label: 'Inventario', to: '/inventario', icon: <LayersIcon /> },
  { label: 'Pedidos', to: '/pedidos', icon: <ReceiptIcon /> },
  { label: 'Reportes', to: '/reportes', icon: <ChartIcon /> },
  { label: 'Usuarios', to: '/usuarios', icon: <UsersIcon />, adminOnly: true },
]

type SidebarProps = {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const esAdmin = getUser()?.rol === 'administrador'
  const items = NAV_ITEMS.filter((item) => esAdmin || !item.adminOnly)

  return (
    <>
      {/* Fondo del menú móvil */}
      <div
        className={`fixed inset-0 z-40 bg-text/40 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-black/5 bg-surface transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navegación principal"
      >
        <div className="flex h-16 items-center justify-between border-b border-black/5 px-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:bg-bg hover:text-text lg:hidden"
            aria-label="Cerrar menú"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-xs font-medium tracking-wide text-muted uppercase">Menú</p>

          {items.map((item) =>
            item.disabled || !item.to ? (
              <div
                key={item.label}
                aria-disabled="true"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted/80"
              >
                <span className="text-muted/60">{item.icon}</span>
                <span className="flex-1">{item.label}</span>
                <span className="rounded-full bg-bg px-2 py-0.5 text-[11px] font-medium text-muted">
                  Próximamente
                </span>
              </div>
            ) : (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-soft text-primary-dark'
                      : 'text-text hover:bg-bg'
                  }`
                }
              >
                <span className="text-muted">{item.icon}</span>
                {item.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="border-t border-black/5 px-4 py-4">
          <p className="text-xs text-muted">Panel de administración</p>
          <p className="mt-1 text-xs text-muted/70">Versión 0.4 · Día 4</p>
        </div>
      </aside>
    </>
  )
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function HomeIcon() {
  return (
    <Icon>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9.5 21v-6h5v6" />
    </Icon>
  )
}

function BoxIcon() {
  return (
    <Icon>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </Icon>
  )
}

function LayersIcon() {
  return (
    <Icon>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </Icon>
  )
}

function ReceiptIcon() {
  return (
    <Icon>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </Icon>
  )
}

function ChartIcon() {
  return (
    <Icon>
      <path d="M4 20v-8M10 20V6M16 20v-5M2 20h20" />
    </Icon>
  )
}

function UsersIcon() {
  return (
    <Icon>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.5a3 3 0 0 1 0 5.5" />
      <path d="M17.5 14.5A5 5 0 0 1 21 19.5" />
    </Icon>
  )
}

function CloseIcon() {
  return (
    <Icon>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  )
}
