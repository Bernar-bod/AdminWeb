import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import Modal from './Modal'
import { createProduct, updateProduct, type Product } from '../lib/products'

type ProductFormModalProps = {
  open: boolean
  product: Product | null
  categorias: string[]
  onClose: () => void
  onSaved: () => void
}

type FormState = {
  codigo: string
  nombre: string
  categoria: string
  precio: string
  stock: string
  stock_minimo: string
  proveedor: string
  descripcion: string
  foto_url: string
}

const EMPTY: FormState = {
  codigo: '',
  nombre: '',
  categoria: '',
  precio: '',
  stock: '0',
  stock_minimo: '0',
  proveedor: '',
  descripcion: '',
  foto_url: '',
}

function toForm(product: Product | null): FormState {
  if (!product) return EMPTY
  return {
    codigo: product.codigo,
    nombre: product.nombre,
    categoria: product.categoria,
    precio: product.precio,
    stock: String(product.stock),
    stock_minimo: String(product.stock_minimo),
    proveedor: product.proveedor ?? '',
    descripcion: product.descripcion ?? '',
    foto_url: product.foto_url ?? '',
  }
}

function errorMessage(error: unknown): string {
  if (!isAxiosError(error)) {
    return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
  }
  const detail = (error.response?.data as { detail?: unknown } | undefined)?.detail

  if (Array.isArray(detail)) {
    const mensajes = detail
      .map((item) => {
        if (item && typeof item === 'object' && 'msg' in item) {
          const campo = Array.isArray((item as { loc?: unknown }).loc)
            ? (item as { loc: unknown[] }).loc.filter((parte) => parte !== 'body').join('.')
            : ''
          return campo ? `${campo}: ${String((item as { msg: unknown }).msg)}` : String(item)
        }
        return ''
      })
      .filter(Boolean)
    if (mensajes.length) return mensajes.join(' · ')
  }

  if (typeof detail === 'string' && detail.trim()) return detail
  if (!error.response) return 'No se pudo conectar con el servidor.'
  return 'No se pudo guardar el producto. Revisa los datos e inténtalo de nuevo.'
}

export default function ProductFormModal({
  open,
  product,
  categorias,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [form, setForm] = useState<FormState>(toForm(product))
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(toForm(product))
      setError(null)
    }
  }, [open, product])

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const requeridos: Array<[keyof FormState, string]> = [
      ['codigo', 'El código'],
      ['nombre', 'El nombre'],
      ['categoria', 'La categoría'],
      ['precio', 'El precio'],
    ]
    for (const [campo, etiqueta] of requeridos) {
      if (!form[campo].trim()) {
        setError(`${etiqueta} es obligatorio.`)
        return
      }
    }

    const precio = Number(form.precio)
    if (!Number.isFinite(precio) || precio < 0) {
      setError('El precio debe ser un número mayor o igual a cero.')
      return
    }

    const stock = Number(form.stock)
    const stockMinimo = Number(form.stock_minimo)
    if (!Number.isInteger(stock) || stock < 0) {
      setError('El stock debe ser un número entero mayor o igual a cero.')
      return
    }
    if (!Number.isInteger(stockMinimo) || stockMinimo < 0) {
      setError('El stock mínimo debe ser un número entero mayor o igual a cero.')
      return
    }

    setSaving(true)
    setError(null)

    const base = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim(),
      precio: precio.toFixed(2),
      stock_minimo: stockMinimo,
      proveedor: form.proveedor.trim() || null,
      descripcion: form.descripcion.trim() || null,
      foto_url: form.foto_url.trim() || null,
    }

    try {
      if (product) {
        await updateProduct(product.id, base)
      } else {
        await createProduct({ ...base, stock })
      }
      onSaved()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={product ? 'Editar producto' : 'Nuevo producto'}
      description={
        product
          ? 'El stock se ajusta desde Inventario para que quede registrado en el kardex.'
          : 'Los campos marcados con * son obligatorios.'
      }
      onClose={onClose}
      wide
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
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Código *" htmlFor="producto-codigo">
            <input
              id="producto-codigo"
              value={form.codigo}
              onChange={(event) => update('codigo', event.target.value)}
              className={inputClass}
              placeholder="PC-006"
              required
            />
          </Field>
          <Field label="Categoría *" htmlFor="producto-categoria">
            <input
              id="producto-categoria"
              list="categorias-producto"
              value={form.categoria}
              onChange={(event) => update('categoria', event.target.value)}
              className={inputClass}
              placeholder="Cuadernos"
              required
            />
            <datalist id="categorias-producto">
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria} />
              ))}
            </datalist>
          </Field>
        </div>

        <Field label="Nombre *" htmlFor="producto-nombre">
          <input
            id="producto-nombre"
            value={form.nombre}
            onChange={(event) => update('nombre', event.target.value)}
            className={inputClass}
            placeholder="Cuaderno argollado 100 hojas"
            required
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Precio *" htmlFor="producto-precio">
            <input
              id="producto-precio"
              type="number"
              min="0"
              step="0.01"
              value={form.precio}
              onChange={(event) => update('precio', event.target.value)}
              className={inputClass}
              placeholder="12500.00"
              required
            />
          </Field>
          <Field
            label={product ? 'Stock actual' : 'Stock inicial'}
            htmlFor="producto-stock"
          >
            <input
              id="producto-stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={(event) => update('stock', event.target.value)}
              className={inputClass}
              disabled={Boolean(product)}
              title={product ? 'El stock se modifica desde Inventario.' : undefined}
              required
            />
          </Field>
          <Field label="Stock mínimo" htmlFor="producto-stock-minimo">
            <input
              id="producto-stock-minimo"
              type="number"
              min="0"
              step="1"
              value={form.stock_minimo}
              onChange={(event) => update('stock_minimo', event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Proveedor" htmlFor="producto-proveedor">
            <input
              id="producto-proveedor"
              value={form.proveedor}
              onChange={(event) => update('proveedor', event.target.value)}
              className={inputClass}
              placeholder="Distribuidora Escolar"
            />
          </Field>
          <Field label="Foto (URL)" htmlFor="producto-foto">
            <input
              id="producto-foto"
              value={form.foto_url}
              onChange={(event) => update('foto_url', event.target.value)}
              className={inputClass}
              placeholder="https://…"
            />
          </Field>
        </div>

        <Field label="Descripción" htmlFor="producto-descripcion">
          <textarea
            id="producto-descripcion"
            value={form.descripcion}
            onChange={(event) => update('descripcion', event.target.value)}
            className={`${inputClass} min-h-20 resize-y`}
            placeholder="Detalle breve del producto"
          />
        </Field>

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
            {saving ? 'Guardando…' : product ? 'Guardar cambios' : 'Crear producto'}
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
