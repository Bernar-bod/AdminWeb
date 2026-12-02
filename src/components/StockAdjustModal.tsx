import { useEffect, useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import Modal from './Modal'
import {
  adjustStock,
  type InventoryItem,
  type StockMovementInput,
} from '../lib/products'

type StockAdjustModalProps = {
  open: boolean
  product: InventoryItem | null
  onClose: () => void
  onAdjusted: () => void
}

export default function StockAdjustModal({
  open,
  product,
  onClose,
  onAdjusted,
}: StockAdjustModalProps) {
  const [tipo, setTipo] = useState<StockMovementInput['tipo']>('entrada')
  const [cantidad, setCantidad] = useState('1')
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setTipo('entrada')
      setCantidad('1')
      setMotivo('')
      setError(null)
    }
  }, [open, product])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!product || saving) return

    const valor = Number(cantidad)
    if (!Number.isInteger(valor) || valor < 0) {
      setError('La cantidad debe ser un número entero mayor o igual a cero.')
      return
    }
    if (tipo !== 'ajuste' && valor <= 0) {
      setError('La cantidad debe ser mayor que cero.')
      return
    }
    if (tipo === 'salida' && valor > product.stock) {
      setError(`Solo hay ${product.stock} unidades disponibles.`)
      return
    }

    setSaving(true)
    setError(null)

    try {
      await adjustStock(product.id, {
        tipo,
        cantidad: valor,
        motivo: motivo.trim() || null,
      })
      onAdjusted()
    } catch (err) {
      if (!isAxiosError(err)) {
        setError('Ocurrió un error inesperado. Inténtalo de nuevo.')
        return
      }
      const detail = (err.response?.data as { detail?: unknown } | undefined)?.detail
      if (typeof detail === 'string' && detail.trim()) {
        setError(detail)
      } else if (!err.response) {
        setError('No se pudo conectar con el servidor.')
      } else {
        setError('No se pudo ajustar el stock. Revisa los datos.')
      }
    } finally {
      setSaving(false)
    }
  }

  const resultado =
    !product || Number.isNaN(Number(cantidad))
      ? null
      : tipo === 'entrada'
        ? product.stock + Number(cantidad)
        : tipo === 'salida'
          ? product.stock - Number(cantidad)
          : Number(cantidad)

  return (
    <Modal
      open={open}
      title="Ajustar inventario"
      description={
        product
          ? `${product.nombre} (${product.codigo}) · stock actual ${product.stock}`
          : undefined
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
        <div>
          <label htmlFor="ajuste-tipo" className="block text-sm font-medium text-text">
            Tipo de movimiento *
          </label>
          <select
            id="ajuste-tipo"
            value={tipo}
            onChange={(event) => setTipo(event.target.value as StockMovementInput['tipo'])}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
          >
            <option value="entrada">Entrada (compra o reposición)</option>
            <option value="salida">Salida (merma o consumo)</option>
            <option value="ajuste">Ajuste por conteo físico</option>
          </select>
        </div>

        <div>
          <label htmlFor="ajuste-cantidad" className="block text-sm font-medium text-text">
            {tipo === 'ajuste' ? 'Nuevo stock *' : 'Cantidad *'}
          </label>
          <input
            id="ajuste-cantidad"
            type="number"
            min="0"
            step="1"
            value={cantidad}
            onChange={(event) => setCantidad(event.target.value)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
            required
          />
          {resultado !== null && (
            <p className="mt-1 text-xs text-muted">
              Stock resultante: <span className="font-semibold text-text">{resultado}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="ajuste-motivo" className="block text-sm font-medium text-text">
            Motivo
          </label>
          <input
            id="ajuste-motivo"
            value={motivo}
            onChange={(event) => setMotivo(event.target.value)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
            placeholder="Compra a proveedor, conteo mensual…"
          />
        </div>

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
            {saving ? 'Guardando…' : 'Registrar movimiento'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
