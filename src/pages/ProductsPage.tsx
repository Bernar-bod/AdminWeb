import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'

export default function ProductsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Productos"
        description="Catálogo de artículos disponibles en la librería."
        actions={
          <span title="Disponible en el Día 4" className="inline-block">
            <button
              type="button"
              disabled
              aria-describedby="nuevo-producto-nota"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white opacity-60 disabled:cursor-not-allowed"
            >
              Nuevo producto
            </button>
            <span id="nuevo-producto-nota" className="sr-only">
              Disponible en el Día 4
            </span>
          </span>
        }
      />

      <EmptyState
        title="Aún no hay productos registrados"
        description="Cuando agregues productos al catálogo podrás verlos aquí. Esta sección se conectará con la API en el Día 4."
      />
    </div>
  )
}
