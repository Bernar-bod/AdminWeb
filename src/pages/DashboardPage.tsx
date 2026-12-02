import PageHeader from '../components/PageHeader'
import { getUser, getRoleLabel } from '../lib/auth'

type SummaryCard = {
  label: string
  value: string
  hint: string
  tone?: 'default' | 'warning'
}

const SUMMARY: SummaryCard[] = [
  { label: 'Productos', value: '128', hint: 'Artículos en catálogo' },
  { label: 'Stock bajo', value: '7', hint: 'Requieren reposición', tone: 'warning' },
  { label: 'Pedidos pendientes', value: '12', hint: 'Por atender' },
  { label: 'Por cobrar', value: '$12,450.00', hint: 'Saldo pendiente' },
]

export default function DashboardPage() {
  const nombre = getUser()?.nombre
  const saludo = nombre ? `Hola, ${nombre}.` : 'Bienvenido.'

  return (
    <div className="space-y-8">
      <PageHeader
        title="Resumen"
        description={`${saludo} Sesión iniciada como ${getRoleLabel().toLowerCase()}.`}
      />

      <div
        role="status"
        className="flex items-start gap-3 rounded-xl border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-warning"
      >
        <span aria-hidden="true" className="mt-0.5 font-semibold">
          !
        </span>
        <p>Datos de ejemplo — se conectarán en el Día 4</p>
      </div>

      <section aria-label="Resumen de la librería" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SUMMARY.map((card) => (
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
        <h2 className="text-base font-semibold text-text">Alcance de este panel</h2>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          <li>Catálogo y productos: disponible en el Día 1 como vista inicial.</li>
          <li>Inventario, pedidos y reportes: se habilitarán en los próximos días.</li>
          <li>La conexión con la API se habilitará en el Día 4.</li>
        </ul>
      </section>
    </div>
  )
}
