import { useState } from 'react'
import Modal from './Modal'
import OrderStatusBadge from './OrderStatusBadge'
import { formatMoney } from '../lib/products'
import {
  apiErrorMessage,
  changeOrderStatus,
  confirmOrder,
  downloadReceipt,
  formatDateTime,
  metodoLabel,
  type OrderDetail,
} from '../lib/orders'

type OrderDetailModalProps = {
  open: boolean
  order: OrderDetail | null
  loading: boolean
  onClose: () => void
  onChanged: () => void
  onRequestPayment: (order: OrderDetail) => void
}

/** Detalle completo del pedido con acciones de estado (RF-12, CA-10). */
export default function OrderDetailModal({
  open,
  order,
  loading,
  onClose,
  onChanged,
  onRequestPayment,
}: OrderDetailModalProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [descargando, setDescargando] = useState<number | null>(null)

  async function descargarComprobante(pagoId: number) {
    if (descargando !== null) return
    setDescargando(pagoId)
    setError(null)
    try {
      await downloadReceipt(pagoId)
    } catch (err) {
      setError(apiErrorMessage(err, 'No se pudo descargar el comprobante.'))
    } finally {
      setDescargando(null)
    }
  }

  async function ejecutar(accion: () => Promise<unknown>) {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      await accion()
      onChanged()
    } catch (err) {
      setError(apiErrorMessage(err, 'No se pudo actualizar el pedido.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      title={order ? `Pedido #${order.id}` : 'Pedido'}
      description={order ? `Creado el ${formatDateTime(order.created_at)}` : undefined}
      onClose={onClose}
      wide
    >
      {loading && !order ? (
        <p className="py-8 text-center text-sm text-muted">Cargando pedido…</p>
      ) : !order ? (
        <p className="py-8 text-center text-sm text-muted">
          No se pudo cargar el pedido.
        </p>
      ) : (
        <div className="space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-muted">
              <p>
                Cliente:{' '}
                <span className="font-medium text-text">
                  {order.cliente_nombre ?? 'Sin nombre'}
                </span>
              </p>
              {order.vendedor_nombre && (
                <p className="mt-0.5">Atendido por {order.vendedor_nombre}</p>
              )}
            </div>
            <OrderStatusBadge estado={order.estado} />
          </div>

          <div className="grid gap-3 rounded-xl bg-bg p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted">Total</p>
              <p className="mt-1 text-lg font-semibold text-text">
                {formatMoney(order.total)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Pagado</p>
              <p className="mt-1 text-lg font-semibold text-success">
                {formatMoney(order.total_pagado)}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Saldo</p>
              <p
                className={`mt-1 text-lg font-semibold ${
                  Number(order.saldo) > 0 ? 'text-warning' : 'text-success'
                }`}
              >
                {formatMoney(order.saldo)}
              </p>
            </div>
          </div>

          <section>
            <h3 className="text-sm font-semibold text-text">Productos</h3>
            <ul className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5">
              {order.detalles.map((item) => (
                <li
                  key={item.producto_id}
                  className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-text">{item.nombre}</p>
                    <p className="text-xs text-muted">
                      {item.cantidad} × {formatMoney(item.precio_unitario)}
                    </p>
                  </div>
                  <p className="font-medium text-text">{formatMoney(item.subtotal)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-text">Abonos y pagos</h3>
            {order.pagos.length === 0 ? (
              <p className="mt-2 rounded-xl border border-black/5 px-4 py-3 text-sm text-muted">
                Todavía no hay pagos registrados.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-black/5 rounded-xl border border-black/5">
                {order.pagos.map((pago) => (
                  <li
                    key={pago.id}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-text">{metodoLabel(pago.metodo)}</p>
                      <p className="text-xs text-muted">
                        {formatDateTime(pago.created_at)}
                        {pago.referencia ? ` · ${pago.referencia}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-success">
                        {formatMoney(pago.monto)}
                      </p>
                      <button
                        type="button"
                        disabled={descargando !== null}
                        onClick={() => void descargarComprobante(pago.id)}
                        className="rounded-lg border border-black/10 px-2.5 py-1 text-xs font-medium text-text hover:bg-bg disabled:opacity-60"
                      >
                        {descargando === pago.id ? 'Generando…' : 'PDF'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex flex-wrap justify-end gap-2 border-t border-black/5 pt-4">
            {Number(order.saldo) > 0 && order.estado !== 'cancelado' && (
              <button
                type="button"
                onClick={() => onRequestPayment(order)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
              >
                Registrar abono
              </button>
            )}

            {order.estado === 'pendiente' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void ejecutar(() => confirmOrder(order.id))}
                className="rounded-lg border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary-soft disabled:opacity-60"
              >
                Confirmar pedido
              </button>
            )}

            {order.estado === 'confirmado' && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void ejecutar(() => changeOrderStatus(order.id, 'preparado'))
                }
                className="rounded-lg border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary-soft disabled:opacity-60"
              >
                Marcar preparado
              </button>
            )}

            {order.estado === 'preparado' && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void ejecutar(() => changeOrderStatus(order.id, 'entregado'))
                }
                className="rounded-lg border border-success/30 px-4 py-2 text-sm font-medium text-success hover:bg-success/5 disabled:opacity-60"
              >
                Marcar entregado
              </button>
            )}

            {(order.estado === 'pendiente' ||
              order.estado === 'confirmado' ||
              order.estado === 'preparado') && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void ejecutar(() => changeOrderStatus(order.id, 'cancelado'))
                }
                className="rounded-lg border border-danger/30 px-4 py-2 text-sm font-medium text-danger hover:bg-danger/5 disabled:opacity-60"
              >
                Cancelar pedido
              </button>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}
