/**
 * Sesión del administrador.
 * Por ahora se guarda en localStorage; en días posteriores se reemplazará
 * por una estrategia de sesión validada contra la API.
 */

const TOKEN_KEY = 'access_token'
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

export function getAdminName(): string | null {
  return safeGet(ADMIN_NAME_KEY)
}

export function isAuthenticated(): boolean {
  return Boolean(getToken())
}

export function saveSession(token: string, adminName?: string | null) {
  safeSet(TOKEN_KEY, token)
  if (adminName?.trim()) {
    safeSet(ADMIN_NAME_KEY, adminName.trim())
  }
}

export function clearSession() {
  safeRemove(TOKEN_KEY)
  safeRemove(ADMIN_NAME_KEY)
}
