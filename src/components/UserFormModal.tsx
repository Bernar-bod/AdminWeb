import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import Modal from './Modal'
import { apiErrorMessage } from '../lib/orders'
import {
  createUser,
  ROLES,
  updateUser,
  type Role,
  type User,
} from '../lib/users'

type UserFormModalProps = {
  open: boolean
  user: User | null
  onClose: () => void
  onSaved: () => void
}

const EMPTY = {
  nombre: '',
  email: '',
  password: '',
  rol: 'cliente' as Role,
  telefono: '',
  activo: true,
}

export default function UserFormModal({
  open,
  user,
  onClose,
  onSaved,
}: UserFormModalProps) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setError(null)
    setForm(
      user
        ? {
            nombre: user.nombre,
            email: user.email,
            password: '',
            rol: user.rol,
            telefono: user.telefono ?? '',
            activo: user.activo,
          }
        : EMPTY,
    )
  }, [open, user])

  function update(campo: keyof typeof EMPTY, valor: string | boolean) {
    setForm((actual) => ({ ...actual, [campo]: valor }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setError(null)

    if (!form.nombre.trim() || form.nombre.trim().length < 2) {
      setError('Ingresa el nombre completo.')
      return
    }
    if (!user && (!form.email.includes('@') || !form.email.includes('.'))) {
      setError('Ingresa un correo electrónico válido.')
      return
    }
    if (!user && form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (user && form.password && form.password.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.')
      return
    }

    setSaving(true)
    try {
      if (user) {
        await updateUser(user.id, {
          nombre: form.nombre.trim(),
          telefono: form.telefono.trim() || null,
          rol: form.rol,
          activo: form.activo,
          ...(form.password ? { password: form.password } : {}),
        })
      } else {
        await createUser({
          nombre: form.nombre.trim(),
          email: form.email.trim(),
          password: form.password,
          rol: form.rol,
          telefono: form.telefono,
        })
      }
      onSaved()
    } catch (err) {
      setError(
        apiErrorMessage(
          err,
          user
            ? 'No se pudo actualizar la cuenta.'
            : 'No se pudo crear la cuenta.',
        ),
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={user ? 'Editar cuenta' : 'Nueva cuenta'}
      description={
        user
          ? 'Puedes cambiar el rol, el estado o la contraseña.'
          : 'El administrador crea cuentas para vendedores y clientes.'
      }
      onClose={onClose}
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Field label="Nombre completo *" htmlFor="usuario-nombre">
          <input
            id="usuario-nombre"
            value={form.nombre}
            onChange={(event) => update('nombre', event.target.value)}
            className={inputClass}
            placeholder="Ana María Torres"
            required
          />
        </Field>

        <Field label="Correo electrónico *" htmlFor="usuario-email">
          <input
            id="usuario-email"
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            className={inputClass}
            placeholder="cuenta@papercontrol.com"
            disabled={Boolean(user)}
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Rol *" htmlFor="usuario-rol">
            <select
              id="usuario-rol"
              value={form.rol}
              onChange={(event) => update('rol', event.target.value as Role)}
              className={inputClass}
            >
              {ROLES.map((rol) => (
                <option key={rol.value} value={rol.value}>
                  {rol.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Teléfono" htmlFor="usuario-telefono">
            <input
              id="usuario-telefono"
              value={form.telefono}
              onChange={(event) => update('telefono', event.target.value)}
              className={inputClass}
              placeholder="300 123 4567"
            />
          </Field>
        </div>

        <Field
          label={user ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
          htmlFor="usuario-password"
        >
          <input
            id="usuario-password"
            type="password"
            value={form.password}
            onChange={(event) => update('password', event.target.value)}
            className={inputClass}
            placeholder={user ? 'Déjala vacía para conservarla' : 'Mínimo 8 caracteres'}
            autoComplete="new-password"
          />
        </Field>

        {user && (
          <label className="flex items-center gap-2 text-sm text-text">
            <input
              type="checkbox"
              checked={form.activo}
              onChange={(event) => update('activo', event.target.checked)}
              className="h-4 w-4 rounded border-black/20 text-primary focus:ring-primary/30"
            />
            Cuenta activa (puede iniciar sesión)
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-black/10 px-4 py-2 text-sm font-medium text-text hover:bg-bg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Guardando…' : user ? 'Guardar cambios' : 'Crear cuenta'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

const inputClass =
  'mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none disabled:bg-bg disabled:text-muted'

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-text">
        {label}
      </label>
      {children}
    </div>
  )
}
