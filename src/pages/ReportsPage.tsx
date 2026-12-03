import { useCallback, useEffect, useMemo, useState } from 'react'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import { formatMoney } from '../lib/products'
import { formatDate } from '../lib/orders'
import {
  fetchReceivables,
  fetchRotation,
  fetchSales,
  type CuentasPorCobrar,
  type ResumenVentas,
  type Rotacion,
} from '../lib/reports'

function fechaCorta(valor: string): string {
  const fecha = new Date(`${valor}T12:00:00`)
  if (Number.isNaN(fecha.getTime())) return valor
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
  }).format(fecha)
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
    <article className="rounded-xl border border-black/5 bg-surface p-6 shadow-sm">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  )
}

export default function ReportsPage() {
  const [ventas, setVentas] = useState<ResumenVentas | null>(null)
  const [rotacion, setRotacion] = useState<Rotacion | null>(null)
  const [cartera, setCartera] = useState<CuentasPorCobrar | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [resumen, productos, porCobrar] = await Promise.all([
        fetchSales(14),
        fetchRotation(8),
        fetchReceivables(),
      ])
      setVentas(resumen)
      setRotacion(productos)
      setCartera(porCobrar)
    } catch {
      setError(
        'No se pudieron cargar los reportes. Verifica la conexión con la API.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const maximo = useMemo(() => {
    if (!ventas) return 0
    return Math.max(...ventas.serie.map((dia) => Number(dia.total)), 0)
  }, [ventas])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Ventas, productos con rotación y cuentas por cobrar de la librería."
      />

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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Ventas de hoy"
          value={ventas ? formatMoney(ventas.hoy) : '—'}
          hint="Pagos cobrados hoy"
        />
        <SummaryCard
          label="Esta semana"
          value={ventas ? formatMoney(ventas.semana) : '—'}
          hint="Desde el lunes"
        />
        <SummaryCard
          label="Este mes"
          value={ventas ? formatMoney(ventas.mes) : '—'}
          hint="Desde el día 1"
        />
        <SummaryCard
          label="Por cobrar"
          value={cartera ? formatMoney(cartera.total) : '—'}
          hint={
            cartera ? `${cartera.cantidad} pedido(s) con saldo` : 'Cartera pendiente'
          }
        />
      </section>

      <section className="rounded-xl border border-black/5 bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-text">
              Ventas de los últimos 14 días
            </h2>
            <p className="mt-1 text-xs text-muted">
              Pagos registrados por día · total{' '}
              {ventas ? formatMoney(ventas.total_periodo) : '—'}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-muted">Cargando ventas…</p>
        ) : !ventas || ventas.serie.every((dia) => Number(dia.total) === 0) ? (
          <p className="mt-6 text-sm text-muted">
            Todavía no hay pagos registrados en este periodo.
          </p>
        ) : (
          <div className="mt-6 flex h-56 items-end gap-2 overflow-x-auto pb-2">
            {ventas.serie.map((dia) => {
              const valor = Number(dia.total)
              const alto = maximo > 0 ? Math.max((valor / maximo) * 100, valor > 0 ? 4 : 0) : 0
              return (
                <div
                  key={dia.fecha}
                  className="group flex min-w-8 flex-1 flex-col items-center gap-1"
                  title={`${fechaCorta(dia.fecha)}: ${formatMoney(dia.total)} (${dia.pagos} pago/s)`}
                >
                  <span className="text-[10px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                    {formatMoney(dia.total)}
                  </span>
                  <div className="flex h-40 w-full items-end">
                    <div
                      className="w-full rounded-t bg-primary/80 transition-colors group-hover:bg-primary"
                      style={{ height: `${alto}%` }}
                    />
                  </div>
                  <span className="text-[10px] whitespace-nowrap text-muted">
                    {fechaCorta(dia.fecha)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-black/5 bg-surface p-6">
          <h2 className="text-base font-semibold text-text">Más vendidos</h2>
          <p className="mt-1 text-xs text-muted">
            Cantidades de pedidos entregados (RF-23).
          </p>
          {!rotacion || rotacion.mas_vendidos.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              Aún no hay pedidos entregados para calcular la rotación.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-black/5">
              {rotacion.mas_vendidos.map((item) => (
                <li
                  key={item.producto_id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-text">{item.nombre}</p>
                    <p className="font-mono text-xs text-muted">{item.codigo}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-text">{item.cantidad} u.</p>
                    <p className="text-xs text-muted">{formatMoney(item.total)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-black/5 bg-surface p-6">
          <h2 className="text-base font-semibold text-text">Baja rotación</h2>
          <p className="mt-1 text-xs text-muted">
            Productos activos con menos salidas en pedidos entregados.
          </p>
          {!rotacion || rotacion.baja_rotacion.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No hay productos activos.</p>
          ) : (
            <ul className="mt-4 divide-y divide-black/5">
              {rotacion.baja_rotacion.map((item) => (
                <li
                  key={item.producto_id}
                  className="flex items-center justify-between gap-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-text">{item.nombre}</p>
                    <p className="font-mono text-xs text-muted">{item.codigo}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      item.cantidad === 0
                        ? 'bg-warning/10 text-warning'
                        : 'bg-bg text-muted'
                    }`}
                  >
                    {item.cantidad} u.
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-black/5 bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-text">
              Cuentas por cobrar
            </h2>
            <p className="mt-1 text-xs text-muted">
              Pedidos no cancelados con saldo mayor a cero (RF-24).
            </p>
          </div>
          <span className="rounded-full bg-warning/10 px-3 py-1 text-sm font-medium text-warning">
            {cartera ? formatMoney(cartera.total) : '—'}
          </span>
        </div>

        {!cartera || cartera.pedidos.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="Sin cuentas por cobrar"
              description="Todos los pedidos están pagados o no hay pedidos registrados."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-black/5 text-xs tracking-wide text-muted uppercase">
                  <th className="py-2 pr-4 font-medium">Pedido</th>
                  <th className="py-2 pr-4 font-medium">Cliente</th>
                  <th className="py-2 pr-4 font-medium">Fecha</th>
                  <th className="py-2 pr-4 font-medium">Vence</th>
                  <th className="py-2 text-right font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {cartera.pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td className="py-3 pr-4 font-medium text-text">
                      #{pedido.id}
                    </td>
                    <td className="py-3 pr-4 text-text">
                      {pedido.cliente_nombre ?? 'Cliente'}
                    </td>
                    <td className="py-3 pr-4 text-muted">
                      {formatDate(pedido.created_at)}
                    </td>
                    <td className="py-3 pr-4 text-muted">
                      {pedido.fecha_vencimiento
                        ? formatDate(pedido.fecha_vencimiento)
                        : '—'}
                    </td>
                    <td className="py-3 text-right font-semibold text-warning">
                      {formatMoney(pedido.saldo)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
