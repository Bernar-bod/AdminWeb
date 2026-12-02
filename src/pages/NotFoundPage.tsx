import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="text-sm font-semibold tracking-wide text-primary">404</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text">Página no encontrada</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        La página que buscas no existe o fue movida. Vuelve al inicio para continuar.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        Ir al inicio
      </Link>
    </div>
  )
}
