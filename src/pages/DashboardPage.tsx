import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import { getUser, getRoleLabel } from '../lib/auth'
import { fetchCashClose, fetchOrders, type CashClose } from '../lib/orders'
import {
  fetchInventorySummary,
  fetchStockAlerts,
  formatMoney,
  type InventoryItem,
  type InventorySummary,
} from '../lib/products'

type SummaryCard = {
  label: string
  value: string
  hint: string
  tone?: 'default' | 'warning'
}

export default function DashboardPage() {
  const [resumen, setResumen] = useState<InventorySummary | null>(null)
  const [alertas, setAlertas] = useState<InventoryItem[]>([])
  const [pendientes, setPendientes] = useState<number | null>(null)
  const [caja, setCaja] = useState<CashClose | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [recarga, setRecarga] = useState(0)

  const nombre = getUser()?.nombre
  const saludo = nombre ? `Hola, ${nombre}.` : 'Bienvenido.'

  useEffect(() => {
    let activo = true
    setError(null)

    Promise.all([
      fetchInventorySummary(),
      fetchStockAlerts(),
      fetchOrders({ estado: 'pendiente' }),
      fetchCashClose(),
    ])
      .then(([totales, listaAlertas, pedidosPendientes, cierre]) => {
        if (!activo) return
        setResumen(totales)
        setAlertas(listaAlertas)
        setPendientes(pedidosPendientes.length)
        setCaja(cierre)
      })
      .catch(() => {
        if (activo) {
          setError('No se pudieron cargar los indicadores. Verifica la conexión con la API.')
        }
      })

    return () => {
      activo = false
    }
  }, [recarga])

  const tarjetas: SummaryCard[] = [
    {
      label: 'Productos',
      value: resumen ? String(resumen.total_productos) : '—',
      hint: 'Artículos activos en catálogo',
    },
    {
      label: 'Stock bajo',
      value: resumen ? String(resumen.productos_bajo_stock) : '—',
      hint: 'Requieren reposición',
      tone: resumen && resumen.productos_bajo_stock > 0 ? 'warning' : 'default',
    },
    {
      label: 'Unidades',
      value: resumen ? String(resumen.unidades) : '—',
      hint: 'Existencias totales',
    },
    {
      label: 'Valor del inventario',
      value: resumen ? formatMoney(resumen.valor_total) : '—',
      hint: 'Precio de venta × stock',
    },
    {
      label: 'Pedidos pendientes',
      value: pendientes !== null ? String(pendientes) : '—',
      hint: 'Por confirmar y descontar stock',
      tone: pendientes && pendientes > 0 ? 'warning' : 'default',
    },
    {
      label: 'Caja de hoy',
      value: caja ? formatMoney(caja.total) : '—',
      hint: caja ? `${caja.cantidad_pagos} pago(s) registrados` : 'Pagos del día',
    },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        title="Resumen"
        description={`${saludo} Sesión iniciada como ${getRoleLabel().toLowerCase()}.`}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRecarga((valor) => valor + 1)}
            className="shrink-0 font-medium underline"
          >
            Reintentar
          </button>
        </div>
      )}

      <section aria-label="Resumen de la librería" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tarjetas.map((card) => (
          <article key={card.label} className="rounded-xl border border-black/5 bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-muted">{card.label}</p>
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  card.tone === 'warning' ? 'bg-warning' : 'bg-primary'
                }`}
              />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{card.value}</p>
            <p className="mt-1 text-xs text-muted">{card.hint}</p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-black/5 bg-surface p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-text">Alertas de stock mínimo</h2>
          <span className="text-xs text-muted">
            {alertas.length === 0 ? 'Sin alertas' : `${alertas.length} producto(s)`}
          </span>
        </div>

        {alertas.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Todos los productos están por encima de su stock mínimo.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-black/5">
            {alertas.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-text">{item.nombre}</p>
                  <p className="font-mono text-xs text-muted">{item.codigo}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-warning">
                    {item.stock} / mínimo {item.stock_minimo}
                  </p>
                  <p className="text-xs text-muted">{item.categoria}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-black/5 bg-surface p-6">
        <h2 className="text-base font-semibold text-text">Alcance de este panel</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          <li>Catálogo e inventario: conectados a la API con datos reales.</li>
          <li>Pedidos: confirmación con descuento de stock, estados y pagos/abonos.</li>
          <li>Caja: totales del día por método de pago.</li>
          <li>Reportes: ventas por día/semana/mes, rotación y cuentas por cobrar.</li>
          <li>Los movimientos de stock quedan registrados en el kardex.</li>
        </ul>
      </section>
    </div>
  )
}
