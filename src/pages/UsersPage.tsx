import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import UserFormModal from '../components/UserFormModal'
import { getUser } from '../lib/auth'
import { fetchUsers, roleLabel, ROLES, type Role, type User } from '../lib/users'

export default function UsersPage() {
  const [usuarios, setUsuarios] = useState<User[]>([])
  const [rol, setRol] = useState<Role | ''>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<User | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const yo = getUser()

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const datos = await fetchUsers(rol ? { rol } : {})
      setUsuarios(datos)
    } catch {
      setError('No se pudieron cargar las cuentas. Verifica la conexión con la API.')
    } finally {
      setLoading(false)
    }
  }, [rol])

  useEffect(() => {
    void cargar()
  }, [cargar])

  function abrirNueva() {
    setEditando(null)
    setAviso(null)
    setModalAbierto(true)
  }

  function abrirEdicion(usuario: User) {
    setEditando(usuario)
    setAviso(null)
    setModalAbierto(true)
  }

  function guardado() {
    setModalAbierto(false)
    setAviso(editando ? 'Cuenta actualizada.' : 'Cuenta creada.')
    void cargar()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Cuentas, roles y permisos de administradores, vendedores y clientes."
        actions={
          <button
            type="button"
            onClick={abrirNueva}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Nueva cuenta
          </button>
        }
      />

      {aviso && (
        <div
          role="status"
          className="rounded-lg border border-success/20 bg-success/5 px-3 py-2 text-sm text-success"
        >
          {aviso}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void cargar()}
            className="shrink-0 font-medium underline"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setRol('')}
          className={`rounded-full px-3 py-1.5 text-sm font-medium ${
            rol === ''
              ? 'bg-primary-soft text-primary-dark'
              : 'bg-surface text-muted hover:bg-bg'
          }`}
        >
          Todas
        </button>
        {ROLES.map((opcion) => (
          <button
            key={opcion.value}
            type="button"
            onClick={() => setRol(opcion.value)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              rol === opcion.value
                ? 'bg-primary-soft text-primary-dark'
                : 'bg-surface text-muted hover:bg-bg'
            }`}
          >
            {opcion.label}
          </button>
        ))}
      </div>

      <section className="rounded-xl border border-black/5 bg-surface">
        {loading ? (
          <p className="p-6 text-sm text-muted">Cargando cuentas…</p>
        ) : usuarios.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="Sin cuentas"
              description="No hay cuentas que coincidan con el filtro seleccionado."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-black/5 text-xs tracking-wide text-muted uppercase">
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  <th className="px-4 py-3 font-medium">Rol</th>
                  <th className="px-4 py-3 font-medium">Teléfono</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 text-right font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-text">{usuario.nombre}</p>
                      {usuario.id === yo?.id && (
                        <p className="text-xs text-muted">Tu cuenta</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{usuario.email}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary-dark">
                        {roleLabel(usuario.rol)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {usuario.telefono ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          usuario.activo
                            ? 'bg-success/10 text-success'
                            : 'bg-danger/10 text-danger'
                        }`}
                      >
                        {usuario.activo ? 'Activa' : 'Inactiva'}
                      </span>
                      {usuario.tiene_push && (
                        <span className="ml-1 rounded-full bg-bg px-2 py-0.5 text-xs text-muted">
                          Push
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => abrirEdicion(usuario)}
                        className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-text hover:bg-bg"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <UserFormModal
        open={modalAbierto}
        user={editando}
        onClose={() => setModalAbierto(false)}
        onSaved={guardado}
      />
    </div>
  )
}
