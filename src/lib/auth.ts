/**
 * Sesión del panel administrativo.
 * Guarda el token y los datos del usuario en localStorage.
 */

export type AdminUser = {
  id?: number
  nombre?: string
  email?: string
  rol?: string
}

const TOKEN_KEY = 'access_token'
const USER_KEY = 'admin_user'
const ADMIN_NAME_KEY = 'admin_name'

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Almacenamiento no disponible (modo privado, cuota llena): la sesión
    // simplemente no persiste y el usuario vuelve al login.
  }
}

function safeRemove(key: string) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Ignorar, ver safeSet.
  }
}

export function getToken(): string | null {
  return safeGet(TOKEN_KEY)
}

export function getUser(): AdminUser | null {
  const raw = safeGet(USER_KEY)
  if (!raw) return null

  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return parsed as AdminUser
  } catch {
    return null
  }
}

export function getAdminName(): string | null {
  const user = getUser()
  const nombre = user?.nombre?.trim()
  if (nombre) return nombre
  return safeGet(ADMIN_NAME_KEY)
}

export function getRoleLabel(): string {
  switch (getUser()?.rol) {
    case 'administrador':
      return 'Administrador'
    case 'vendedor':
      return 'Vendedor'
    case 'cliente':
      return 'Cliente'
    default:
      return 'Usuario'
  }
}

export function isAuthenticated(): boolean {
  return Boolean(getToken())
}

/** Solo administrador y vendedor pueden usar el panel (CA-02). */
export function isStaff(): boolean {
  const user = getUser()
  // Sesiones antiguas sin datos de usuario se dejan pasar; la API sigue
  // rechazando cualquier acción sin permisos.
  if (!user) return true
  return user.rol === 'administrador' || user.rol === 'vendedor'
}

/** El catálogo solo lo modifica el administrador (RF-06). */
export function isAdmin(): boolean {
  return getUser()?.rol === 'administrador'
}

export function saveSession(token: string, user?: AdminUser | null) {
  safeSet(TOKEN_KEY, token)

  if (user) {
    safeSet(USER_KEY, JSON.stringify(user))
    if (user.nombre?.trim()) {
      safeSet(ADMIN_NAME_KEY, user.nombre.trim())
    }
  }
}

export function clearSession() {
  safeRemove(TOKEN_KEY)
  safeRemove(USER_KEY)
  safeRemove(ADMIN_NAME_KEY)
}
