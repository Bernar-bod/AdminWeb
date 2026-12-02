import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ProductFormModal from '../components/ProductFormModal'
import { isAdmin } from '../lib/auth'
import {
  deleteProduct,
  fetchCategories,
  fetchProducts,
  formatMoney,
  type Product,
} from '../lib/products'

export default function ProductsPage() {
  const [productos, setProductos] = useState<Product[]>([])
  const [categorias, setCategorias] = useState<string[]>([])
  const [texto, setTexto] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const [formOpen, setFormOpen] = useState(false)
  const [editando, setEditando] = useState<Product | null>(null)
  const [eliminando, setEliminando] = useState<number | null>(null)

  const admin = isAdmin()

  useEffect(() => {
    const timer = window.setTimeout(() => setBusqueda(texto), 350)
    return () => window.clearTimeout(timer)
  }, [texto])

  const recargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [items, listaCategorias] = await Promise.all([
        fetchProducts({
          q: busqueda.trim() || undefined,
          categoria: categoria || undefined,
        }),
        fetchCategories(),
      ])
      setProductos(items)
      setCategorias(listaCategorias)
    } catch {
      setError('No se pudo cargar el catálogo. Verifica la conexión con la API.')
    } finally {
      setLoading(false)
    }
  }, [busqueda, categoria])

  useEffect(() => {
    void recargar()
  }, [recargar])

  function abrirNuevo() {
    setEditando(null)
    setFormOpen(true)
  }

  function abrirEdicion(producto: Product) {
    setEditando(producto)
    setFormOpen(true)
  }

  async function darDeBaja(producto: Product) {
    const confirmado = window.confirm(
      `¿Dar de baja "${producto.nombre}"? Dejará de aparecer en el catálogo.`,
    )
    if (!confirmado) return

    setEliminando(producto.id)
    setError(null)
    try {
      await deleteProduct(producto.id)
      setAviso(`"${producto.nombre}" se dio de baja del catálogo.`)
      await recargar()
    } catch {
      setError('No se pudo dar de baja el producto. Inténtalo de nuevo.')
    } finally {
      setEliminando(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Productos"
        description="Catálogo de artículos disponibles en la librería."
        actions={
          admin ? (
            <button
              type="button"
              onClick={abrirNuevo}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Nuevo producto
            </button>
          ) : undefined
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

      <div className="flex flex-col gap-3 rounded-xl border border-black/5 bg-surface p-4 sm:flex-row sm:items-center">
        <label htmlFor="buscar-producto" className="sr-only">
          Buscar producto
        </label>
        <input
          id="buscar-producto"
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          placeholder="Buscar por nombre, código o categoría"
          className="w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none sm:max-w-sm"
        />
        <label htmlFor="filtrar-categoria" className="sr-only">
          Filtrar por categoría
        </label>
        <select
          id="filtrar-categoria"
          value={categoria}
          onChange={(event) => setCategoria(event.target.value)}
          className="w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none sm:w-56"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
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
          Cargando productos…
        </div>
      ) : productos.length === 0 ? (
        <EmptyState
          title="No hay productos que coincidan"
          description={
            busqueda || categoria
              ? 'Prueba con otra búsqueda o cambia la categoría.'
              : 'Agrega el primer producto para empezar el catálogo.'
          }
        >
          {admin && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
            >
              Nuevo producto
            </button>
          )}
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/5 bg-surface">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-black/5 bg-bg/60 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Código</th>
                <th scope="col" className="px-4 py-3 font-medium">Producto</th>
                <th scope="col" className="px-4 py-3 font-medium">Categoría</th>
                <th scope="col" className="px-4 py-3 font-medium">Precio</th>
                <th scope="col" className="px-4 py-3 font-medium">Stock</th>
                <th scope="col" className="px-4 py-3 font-medium">Estado</th>
                {admin && (
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {productos.map((producto) => (
                <tr key={producto.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3 font-mono text-xs text-muted">{producto.codigo}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-text">{producto.nombre}</p>
                    {producto.proveedor && (
                      <p className="text-xs text-muted">{producto.proveedor}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted">{producto.categoria}</td>
                  <td className="px-4 py-3 font-medium text-text">
                    {formatMoney(producto.precio)}
                  </td>
                  <td className="px-4 py-3">{producto.stock}</td>
                  <td className="px-4 py-3">
                    <StockBadge producto={producto} />
                  </td>
                  {admin && (
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEdicion(producto)}
                          className="rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-text hover:bg-bg"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void darDeBaja(producto)}
                          disabled={eliminando === producto.id}
                          className="rounded-lg border border-danger/20 px-3 py-1.5 text-xs font-medium text-danger hover:bg-danger/5 disabled:opacity-60"
                        >
                          {eliminando === producto.id ? 'Dando de baja…' : 'Dar de baja'}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ProductFormModal
        open={formOpen}
        product={editando}
        categorias={categorias}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false)
          setAviso(
            editando
              ? 'Producto actualizado correctamente.'
              : 'Producto creado correctamente.',
          )
          void recargar()
        }}
      />
    </div>
  )
}

function StockBadge({ producto }: { producto: Product }) {
  const estado =
    producto.stock <= 0
      ? { label: 'Agotado', className: 'bg-danger/10 text-danger' }
      : producto.bajo_stock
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
