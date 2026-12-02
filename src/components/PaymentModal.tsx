import { useEffect, useState, type FormEvent } from 'react'
import Modal from './Modal'
import { formatMoney } from '../lib/products'
import {
  apiErrorMessage,
  metodoLabel,
  registerPayment,
  type MetodoPago,
  type OrderDetail,
} from '../lib/orders'

type PaymentModalProps = {
  open: boolean
  order: OrderDetail | null
  onClose: () => void
  onRegistered: () => void
}

const METODOS: MetodoPago[] = ['efectivo', 'transferencia', 'deposito']

/** Registra un pago total o un abono sobre un pedido (RF-15/RF-16). */
export default function PaymentModal({
  open,
  order,
  onClose,
  onRegistered,
}: PaymentModalProps) {
  const [monto, setMonto] = useState('')
  const [metodo, setMetodo] = useState<MetodoPago>('efectivo')
  const [referencia, setReferencia] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open && order) {
      setMonto(order.saldo)
      setMetodo('efectivo')
      setReferencia('')
      setError(null)
    }
  }, [open, order])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!order || saving) return

    const valor = Number(monto)
    const saldo = Number(order.saldo)
    if (!Number.isFinite(valor) || valor <= 0) {
      setError('El monto debe ser mayor que cero.')
      return
    }
    if (valor > saldo + 0.001) {
      setError(`El abono supera el saldo pendiente (${formatMoney(saldo)}).`)
      return
    }

    setSaving(true)
    setError(null)
    try {
      await registerPayment(order.id, {
        monto: valor.toFixed(2),
        metodo,
        referencia,
      })
      onRegistered()
    } catch (err) {
      setError(apiErrorMessage(err, 'No se pudo registrar el pago.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={order ? `Registrar pago · Pedido #${order.id}` : 'Registrar pago'}
      description={
        order
          ? `Total ${formatMoney(order.total)} · pagado ${formatMoney(order.total_pagado)} · saldo ${formatMoney(order.saldo)}`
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
          <label htmlFor="pago-monto" className="block text-sm font-medium text-text">
            Monto *
          </label>
          <input
            id="pago-monto"
            type="number"
            min="0.01"
            step="0.01"
            value={monto}
            onChange={(event) => setMonto(event.target.value)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
            required
          />
          <p className="mt-1 text-xs text-muted">
            Puedes abonar una parte o el saldo completo.
          </p>
        </div>

        <div>
          <label htmlFor="pago-metodo" className="block text-sm font-medium text-text">
            Método *
          </label>
          <select
            id="pago-metodo"
            value={metodo}
            onChange={(event) => setMetodo(event.target.value as MetodoPago)}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
          >
            {METODOS.map((item) => (
              <option key={item} value={item}>
                {metodoLabel(item)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pago-referencia" className="block text-sm font-medium text-text">
            Referencia
          </label>
          <input
            id="pago-referencia"
            value={referencia}
            onChange={(event) => setReferencia(event.target.value)}
            maxLength={120}
            className="mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
            placeholder="Número de transferencia o comprobante"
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
            {saving ? 'Registrando…' : 'Registrar pago'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
