import axios, { isAxiosError } from 'axios'
import { clearSession, getToken } from './auth'

/** Cliente HTTP único de la aplicación. */
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Solo cerramos la sesión ante un 401 de una petición autenticada:
    // el login fallido debe mostrar el mensaje del formulario, no redirigir.
    if (isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? ''
      const isLoginRequest = url.includes('/auth/login')

      if (!isLoginRequest) {
        clearSession()
        if (!window.location.pathname.startsWith('/login')) {
          window.location.assign('/login')
        }
      }
    }

    return Promise.reject(error)
  },
)

export default http
