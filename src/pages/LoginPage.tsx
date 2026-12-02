import { useEffect, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { useLocation, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import {
  isAuthenticated,
  isStaff,
  saveSession,
  type AdminUser,
} from '../lib/auth'
import { http } from '../lib/http'

type LoginLocationState = {
  returnTo?: string
}

interface LoginResponse {
  access_token?: string
  token?: string
  user?: {
    id?: number
    nombre?: string
    full_name?: string
    name?: string
    email?: string
    rol?: string
  }
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = (location.state as LoginLocationState | null)?.returnTo ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated() && isStaff()) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return

    setError(null)
    setLoading(true)

    try {
      const { data } = await http.post<LoginResponse>('/auth/login', {
        email: email.trim(),
        password,
      })

      const token = data?.access_token ?? data?.token
      if (!token) {
        setError('La respuesta del servidor no incluyó un token de acceso.')
        return
      }

      if (data?.user?.rol === 'cliente') {
        setError('Esta cuenta es de cliente. El panel es solo para administradores y vendedores.')
        return
      }

      const user: AdminUser = {
        id: data?.user?.id,
        nombre:
          data?.user?.nombre ??
          data?.user?.full_name ??
          data?.user?.name ??
          data?.user?.email?.split('@')[0] ??
          email.split('@')[0],
        email: data?.user?.email ?? email.trim(),
        rol: data?.user?.rol,
      }

      saveSession(token, user)
      navigate(returnTo, { replace: true })
    } catch (err) {
      if (!isAxiosError(err)) {
        setError('Ocurrió un error inesperado. Inténtalo de nuevo.')
        return
      }

      if (!err.response) {
        setError(
          'No se pudo conectar con el servidor. Verifica que la API esté disponible e inténtalo de nuevo.',
        )
      } else if (err.response.status === 401) {
        setError('Correo o contraseña incorrectos.')
      } else {
        const detail = (err.response.data as { detail?: unknown } | undefined)?.detail
        setError(
          typeof detail === 'string' && detail.trim()
            ? detail
            : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <BrandLogo size="lg" />
          <p className="text-sm text-muted">Panel de administración</p>
        </div>

        <div className="rounded-xl border border-black/5 bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-text">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-muted">
            Accede con tu cuenta de administrador o vendedor.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-text">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@papercontrol.com"
                className="mt-2 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-text">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="mt-2 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Ingresando…' : 'Ingresar'}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          API configurada en <span className="font-mono">{import.meta.env.VITE_API_URL}</span>
        </p>
      </div>
    </div>
  )
}
