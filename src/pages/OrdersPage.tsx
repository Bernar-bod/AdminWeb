import { useCallback, useEffect, useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import OrderCreateModal from '../components/OrderCreateModal'
import OrderDetailModal from '../components/OrderDetailModal'
import OrderStatusBadge from '../components/OrderStatusBadge'
import PageHeader from '../components/PageHeader'
import PaymentModal from '../components/PaymentModal'
import { formatMoney } from '../lib/products'
import {
  apiErrorMessage,
  confirmOrder,
  ESTADOS,
  fetchCashClose,
  fetchOrder,
  fetchOrders,
  formatDate,
  type CashClose,
  type OrderDetail,
  type OrderStatus,
  type OrderSummary,
} from '../lib/orders'

/** Fecha local en formato YYYY-MM-DD (sin desfase UTC). */
function hoyLocal(): string {
  const hoy = new Date()
  const mes = String(hoy.getMonth() + 1).padStart(2, '0')
  const dia = String(hoy.getDate()).padStart(2, '0')
  return `${hoy.getFullYear()}-${mes}-${dia}`
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([])
  const [caja, setCaja] = useState<CashClose | null>(null)
  const [fechaCaja, setFechaCaja] = useState(hoyLocal)
  const [porCobrar, setPorCobrar] = useState<{
    total: number
    cantidad: number
  } | null>(null)
  const [estado, setEstado] = useState<OrderStatus | ''>('')
  const [soloSaldo, setSoloSaldo] = useState(false)
  const [texto, setTexto] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const [detalle, setDetalle] = useState<OrderDetail | null>(null)
  const [detalleId, setDetalleId] = useState<number | null>(null)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [pagoPara, setPagoPara] = useState<OrderDetail | null>(null)
  const [confirmando, setConfirmando] = useState<number | null>(null)
  const [crearAbierto, setCrearAbierto] = useState(false)

  const recargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [lista, cierre, conSaldo] = await Promise.all([
        fetchOrders({
          estado: estado || undefined,
          con_saldo: soloSaldo || undefined,
        }),
        fetchCashClose(fechaCaja || undefined),
        fetchOrders({ con_saldo: true }),
      ])
      setOrders(lista)
      setCaja(cierre)
      const pendientes = conSaldo.filter(
        (pedido) => pedido.estado !== 'cancelado',
      )
      setPorCobrar({
        total: pendientes.reduce((suma, pedido) => suma + Number(pedido.saldo), 0),
        cantidad: pendientes.length,
      })
    } catch {
      setError('No se pudieron cargar los pedidos. Verifica la conexión con la API.')
    } finally {
      setLoading(false)
    }
  }, [estado, soloSaldo, fechaCaja])

  useEffect(() => {
    void recargar()
  }, [recargar])

  useEffect(() => {
    if (detalleId === null) return
    let activo = true
    setCargandoDetalle(true)
    fetchOrder(detalleId)
      .then((pedido) => {
        if (activo) setDetalle(pedido)
      })
      .catch(() => {
        if (activo) setError('No se pudo cargar el detalle del pedido.')
      })
      .finally(() => {
        if (activo) setCargandoDetalle(false)
      })
    return () => {
      activo = false
    }
  }, [detalleId])

  const filtrados = useMemo(() => {
    const termino = texto.trim().toLowerCase()
    if (!termino) return orders
    return orders.filter((pedido) => {
      const cliente = pedido.cliente_nombre?.toLowerCase() ?? ''
      return cliente.includes(termino) || String(pedido.id).includes(termino)
    })
  }, [orders, texto])

  async function confirmar(pedido: OrderSummary) {
    if (confirmando !== null) return
    setConfirmando(pedido.id)
    setAviso(null)
    setError(null)
    try {
      await confirmOrder(pedido.id)
      setAviso(`Pedido #${pedido.id} confirmado y stock descontado.`)
      if (detalle?.id === pedido.id) {
        setDetalle(await fetchOrder(pedido.id))
      }
      await recargar()
    } catch (err) {
      setError(apiErrorMessage(err, 'No se pudo confirmar el pedido.'))
    } finally {
      setConfirmando(null)
    }
  }

  async function refrescarDetalle() {
    await recargar()
    if (detalleId !== null) {
      try {
        setDetalle(await fetchOrder(detalleId))
      } catch {
        // La lista ya se actualizó; el modal mostrará el último estado conocido.
      }
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pedidos"
        description="Confirma pedidos, descuenta stock y registra pagos o abonos."
        actions={
          <button
            type="button"
            onClick={() => {
              setAviso(null)
              setCrearAbierto(true)
            }}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            Nuevo pedido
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
            onClick={() => void recargar()}
            className="shrink-0 font-medium underline"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-text">Cierre de caja</h2>
        <label className="flex items-center gap-2 text-sm text-muted">
          Fecha del cierre
          <input
            type="date"
            value={fechaCaja}
            max={hoyLocal()}
            onChange={(event) => setFechaCaja(event.target.value)}
            className="rounded-lg border border-black/10 bg-surface px-3 py-1.5 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
          />
        </label>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label={fechaCaja === hoyLocal() ? 'Caja de hoy' : 'Caja del día'}
          value={caja ? formatMoney(caja.total) : '—'}
          hint="Pagos registrados"
        />
        <SummaryCard
          label="Pagos"
          value={caja ? String(caja.cantidad_pagos) : '—'}
          hint="Movimientos del cierre"
        />
        <SummaryCard
          label="Efectivo"
          value={caja ? formatMoney(caja.por_metodo.efectivo ?? '0') : '—'}
          hint="Recibido en caja"
        />
        <SummaryCard
          label="Transferencias y depósitos"
          value={
            caja
              ? formatMoney(
                  String(
                    Number(caja.por_metodo.transferencia ?? 0) +
                      Number(caja.por_metodo.deposito ?? 0),
                  ),
                )
              : '—'
          }
          hint="Pagos electrónicos"
        />
      </section>

      {porCobrar && porCobrar.cantidad > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/20 bg-warning/5 p-4">
          <div>
            <p className="text-sm font-medium text-text">
              Cuentas por cobrar: {formatMoney(porCobrar.total)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {porCobrar.cantidad} pedido(s) con saldo pendiente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEstado('')
              setTexto('')
              setSoloSaldo(true)
            }}
            className="rounded-lg border border-warning/30 px-3 py-2 text-sm font-medium text-warning hover:bg-warning/10"
          >
            Ver pedidos con saldo
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-black/5 bg-surface p-4 lg:flex-row lg:items-center">
        <label htmlFor="buscar-pedido" className="sr-only">
          Buscar pedido
        </label>
        <input
          id="buscar-pedido"
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          placeholder="Buscar por cliente o número de pedido"
          className="w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none lg:max-w-sm"
        />
        <label htmlFor="filtro-estado" className="sr-only">
          Filtrar por estado
        </label>
        <select
          id="filtro-estado"
          value={estado}
          onChange={(event) => setEstado(event.target.value as OrderStatus | '')}
          className="rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none"
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={soloSaldo}
            onChange={(event) => setSoloSaldo(event.target.checked)}
            className="h-4 w-4 rounded border-black/20 text-primary focus:ring-primary"
          />
          Solo con saldo pendiente
        </label>
        <button
          type="button"
          onClick={() => void recargar()}
          className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-text hover:bg-bg lg:ml-auto"
        >
          Actualizar
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-black/5 bg-surface p-10 text-center text-sm text-muted">
          Cargando pedidos…
        </div>
      ) : filtrados.length === 0 ? (
        <EmptyState
          title="Sin pedidos que mostrar"
          description={
            orders.length === 0
              ? 'Todavía no hay pedidos registrados con estos filtros.'
              : 'Ningún pedido coincide con la búsqueda.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/5 bg-surface">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-black/5 bg-bg/60 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Pedido</th>
                <th scope="col" className="px-4 py-3 font-medium">Cliente</th>
                <th scope="col" className="px-4 py-3 font-medium">Fecha</th>
                <th scope="col" className="px-4 py-3 font-medium">Ítems</th>
                <th scope="col" className="px-4 py-3 font-medium">Total</th>
                <th scope="col" className="px-4 py-3 font-medium">Pagado</th>
                <th scope="col" className="px-4 py-3 font-medium">Saldo</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filtrados.map((pedido) => (
                <tr key={pedido.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted">#{pedido.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-text">
                      {pedido.cliente_nombre ?? 'Sin nombre'}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted">{formatDate(pedido.created_at)}</td>
                  <td className="px-4 py-3 text-muted">{pedido.items}</td>
                  <td className="px-4 py-3">{formatMoney(pedido.total)}</td>
                  <td className="px-4 py-3 text-success">{formatMoney(pedido.total_pagado)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        Number(pedido.saldo) > 0
                          ? 'font-semibold text-warning'
                          : 'text-muted'
                      }
                    >
                      {formatMoney(pedido.saldo)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusBadge estado={pedido.estado} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {pedido.estado === 'pendiente' && (
                        <button
                          type="button"
                          disabled={confirmando !== null}
                          onClick={() => void confirmar(pedido)}
                          className="rounded-lg border border-primary/20 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-soft disabled:opacity-60"
                        >
                          {confirmando === pedido.id ? 'Confirmando…' : 'Confirmar'}
                        </button>
                      )}
                      {Number(pedido.saldo) > 0 && pedido.estado !== 'cancelado' && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              setPagoPara(await fetchOrder(pedido.id))
                            } catch {
                              setError('No se pudo abrir el pago del pedido.')
                            }
                          }}
                          className="rounded-lg border border-success/20 px-3 py-1.5 text-xs font-medium text-success hover:bg-success/5"
                        >
                          Abonar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setDetalle(null)
                          setDetalleId(pedido.id)
                        }}
                        className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-text hover:bg-bg"
                      >
                        Ver
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderDetailModal
        open={detalleId !== null}
        order={detalle}
        loading={cargandoDetalle}
        onClose={() => {
          setDetalleId(null)
          setDetalle(null)
        }}
        onChanged={() => {
          void refrescarDetalle()
        }}
        onRequestPayment={(pedido) => {
          setDetalleId(null)
          setDetalle(null)
          setPagoPara(pedido)
        }}
      />

      <PaymentModal
        open={pagoPara !== null}
        order={pagoPara}
        onClose={() => setPagoPara(null)}
        onRegistered={() => {
          const pedido = pagoPara
          setPagoPara(null)
          setAviso(pedido ? `Pago registrado para el pedido #${pedido.id}.` : null)
          void recargar()
        }}
      />

      <OrderCreateModal
        open={crearAbierto}
        onClose={() => setCrearAbierto(false)}
        onCreated={(pedido) => {
          setCrearAbierto(false)
          setAviso(`Pedido #${pedido.id} creado para ${pedido.cliente_nombre ?? 'el cliente'}.`)
          void recargar()
        }}
      />
    </div>
  )
}

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint: string
}) {
  return (
    <article className="rounded-xl border border-black/5 bg-surface p-5 shadow-sm">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-text">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  )
}
