import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import StockAdjustModal from '../components/StockAdjustModal'
import {
  fetchInventory,
  fetchInventorySummary,
  formatMoney,
  type InventoryItem,
  type InventorySummary,
} from '../lib/products'

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [resumen, setResumen] = useState<InventorySummary | null>(null)
  const [texto, setTexto] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [soloBajo, setSoloBajo] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [ajustando, setAjustando] = useState<InventoryItem | null>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setBusqueda(texto), 350)
    return () => window.clearTimeout(timer)
  }, [texto])

  const recargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [lista, totales] = await Promise.all([
        fetchInventory({
          q: busqueda.trim() || undefined,
          solo_bajo_stock: soloBajo || undefined,
        }),
        fetchInventorySummary(),
      ])
      setItems(lista)
      setResumen(totales)
    } catch {
      setError('No se pudo cargar el inventario. Verifica la conexión con la API.')
    } finally {
      setLoading(false)
    }
  }, [busqueda, soloBajo])

  useEffect(() => {
    void recargar()
  }, [recargar])

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventario"
        description="Existencias, stock mínimo y movimientos de la librería."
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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Productos activos" value={resumen ? String(resumen.total_productos) : '—'} hint="En catálogo" />
        <SummaryCard label="Unidades" value={resumen ? String(resumen.unidades) : '—'} hint="Existencias totales" />
        <SummaryCard
          label="Valor del inventario"
          value={resumen ? formatMoney(resumen.valor_total) : '—'}
          hint="Precio de venta × stock"
        />
        <SummaryCard
          label="Stock bajo"
          value={resumen ? String(resumen.productos_bajo_stock) : '—'}
          hint="Requieren reposición"
          tone={resumen && resumen.productos_bajo_stock > 0 ? 'warning' : 'default'}
        />
      </section>

      {resumen && resumen.productos_bajo_stock > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-warning"
        >
          <span aria-hidden="true" className="mt-0.5 font-semibold">
            !
          </span>
          <p>
            {resumen.productos_bajo_stock}{' '}
            {resumen.productos_bajo_stock === 1
              ? 'producto llegó'
              : 'productos llegaron'}{' '}
            al stock mínimo. Revisa la reposición.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-black/5 bg-surface p-4 sm:flex-row sm:items-center">
        <label htmlFor="buscar-inventario" className="sr-only">
          Buscar en inventario
        </label>
        <input
          id="buscar-inventario"
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          placeholder="Buscar por nombre, código o categoría"
          className="w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none sm:max-w-sm"
        />
        <label className="flex items-center gap-2 text-sm text-text">
          <input
            type="checkbox"
            checked={soloBajo}
            onChange={(event) => setSoloBajo(event.target.checked)}
            className="h-4 w-4 rounded border-black/20 text-primary focus:ring-primary"
          />
          Solo stock bajo
        </label>
        <button
          type="button"
          onClick={() => void recargar()}
          className="rounded-lg border border-black/10 px-3 py-2 text-sm font-medium text-text hover:bg-bg"
        >
          Actualizar
        </button>
      </div>

      {loading ? (
        <div className="rounded-xl border border-black/5 bg-surface p-10 text-center text-sm text-muted">
          Cargando inventario…
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Sin existencias que mostrar"
          description={
            soloBajo
              ? 'Ningún producto está en su stock mínimo. Todo en orden.'
              : 'No hay productos que coincidan con la búsqueda.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/5 bg-surface">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-black/5 bg-bg/60 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Producto</th>
                <th scope="col" className="px-4 py-3 font-medium">Categoría</th>
                <th scope="col" className="px-4 py-3 font-medium">Precio</th>
                <th scope="col" className="px-4 py-3 font-medium">Stock</th>
                <th scope="col" className="px-4 py-3 font-medium">Mínimo</th>
                <th scope="col" className="px-4 py-3 font-medium">Valor</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-text">{item.nombre}</p>
                    <p className="font-mono text-xs text-muted">{item.codigo}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{item.categoria}</td>
                  <td className="px-4 py-3">{formatMoney(item.precio)}</td>
                  <td className="px-4 py-3 font-semibold text-text">{item.stock}</td>
                  <td className="px-4 py-3 text-muted">{item.stock_minimo}</td>
                  <td className="px-4 py-3">{formatMoney(item.valor_stock)}</td>
                  <td className="px-4 py-3">
                    <StockBadge item={item} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setAjustando(item)}
                      className="rounded-lg border border-primary/20 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-soft"
                    >
                      Ajustar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <StockAdjustModal
        open={ajustando !== null}
        product={ajustando}
        onClose={() => setAjustando(null)}
        onAdjusted={() => {
          setAjustando(null)
          setAviso('Movimiento registrado en el kardex.')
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
  tone = 'default',
}: {
  label: string
  value: string
  hint: string
  tone?: 'default' | 'warning'
}) {
  return (
    <article className="rounded-xl border border-black/5 bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${tone === 'warning' ? 'bg-warning' : 'bg-primary'}`}
        />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-text">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  )
}

function StockBadge({ item }: { item: InventoryItem }) {
  const estado =
    item.stock <= 0
      ? { label: 'Agotado', className: 'bg-danger/10 text-danger' }
      : item.bajo_stock
        ? { label: 'Stock bajo', className: 'bg-warning/10 text-warning' }
        : { label: 'Disponible', className: 'bg-success/10 text-success' }

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${estado.className}`}
    >
      {estado.label}
    </span>
  )
}
