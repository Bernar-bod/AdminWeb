import { useEffect, useMemo, useState } from 'react'
import Modal from './Modal'
import { apiErrorMessage, createOrder, type OrderDetail } from '../lib/orders'
import { fetchProducts, formatMoney, type Product } from '../lib/products'
import { fetchUsers, type User } from '../lib/users'

type OrderCreateModalProps = {
  open: boolean
  onClose: () => void
  onCreated: (pedido: OrderDetail) => void
}

export default function OrderCreateModal({
  open,
  onClose,
  onCreated,
}: OrderCreateModalProps) {
  const [clientes, setClientes] = useState<User[]>([])
  const [productos, setProductos] = useState<Product[]>([])
  const [clienteId, setClienteId] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [carrito, setCarrito] = useState<Record<number, number>>({})
  const [vencimiento, setVencimiento] = useState('')
  const [cargando, setCargando] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setClienteId('')
    setBusqueda('')
    setCarrito({})
    setVencimiento('')
    setError(null)
    setCargando(true)

    let activo = true
    Promise.all([fetchUsers({ rol: 'cliente' }), fetchProducts()])
      .then(([listaClientes, listaProductos]) => {
        if (!activo) return
        setClientes(listaClientes)
        setProductos(listaProductos.filter((producto) => producto.activo))
      })
      .catch(() => {
        if (activo) {
          setError('No se pudieron cargar clientes y productos.')
        }
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [open])

  const filtrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    if (!termino) return productos
    return productos.filter(
      (producto) =>
        producto.nombre.toLowerCase().includes(termino) ||
        producto.codigo.toLowerCase().includes(termino),
    )
  }, [productos, busqueda])

  const total = useMemo(
    () =>
      Object.entries(carrito).reduce((suma, [id, cantidad]) => {
        const producto = productos.find((item) => item.id === Number(id))
        return suma + Number(producto?.precio ?? 0) * cantidad
      }, 0),
    [carrito, productos],
  )

  function agregar(producto: Product) {
    if (producto.stock <= 0) return
    setCarrito((actual) => ({
      ...actual,
      [producto.id]: Math.min((actual[producto.id] ?? 0) + 1, producto.stock),
    }))
  }

  function cambiarCantidad(producto: Product, cantidad: number) {
    setCarrito((actual) => {
      if (cantidad <= 0) {
        const copia = { ...actual }
        delete copia[producto.id]
        return copia
      }
      return { ...actual, [producto.id]: Math.min(cantidad, producto.stock) }
    })
  }

  async function handleSubmit() {
    if (guardando) return
    setError(null)
    if (!clienteId) {
      setError('Selecciona el cliente del pedido.')
      return
    }
    const items = Object.entries(carrito).map(([id, cantidad]) => ({
      producto_id: Number(id),
      cantidad,
    }))
    if (items.length === 0) {
      setError('Agrega al menos un producto al pedido.')
      return
    }
    setGuardando(true)
    try {
      const pedido = await createOrder({
        cliente_id: Number(clienteId),
        items,
        fecha_vencimiento: vencimiento || null,
      })
      onCreated(pedido)
    } catch (err) {
      setError(apiErrorMessage(err, 'No se pudo crear el pedido.'))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Modal
      open={open}
      title="Nuevo pedido"
      description="Crea un pedido pendiente para un cliente. El stock se descuenta al confirmarlo."
      onClose={onClose}
      wide
    >
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-sm text-muted">Cargando clientes y productos…</p>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pedido-cliente" className="block text-sm font-medium text-text">
                Cliente *
              </label>
              <select
                id="pedido-cliente"
                value={clienteId}
                onChange={(event) => setClienteId(event.target.value)}
                className={inputClass}
              >
                <option value="">Selecciona un cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nombre} · {cliente.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pedido-vencimiento" className="block text-sm font-medium text-text">
                Fecha de vencimiento (opcional)
              </label>
              <input
                id="pedido-vencimiento"
                type="date"
                value={vencimiento}
                onChange={(event) => setVencimiento(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-black/5">
              <div className="border-b border-black/5 p-3">
                <input
                  value={busqueda}
                  onChange={(event) => setBusqueda(event.target.value)}
                  className={inputClass}
                  placeholder="Buscar por nombre o código…"
                />
              </div>
              <ul className="max-h-64 overflow-y-auto">
                {filtrados.slice(0, 40).map((producto) => (
                  <li
                    key={producto.id}
                    className="flex items-center justify-between gap-3 border-b border-black/5 px-3 py-2 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-text">
                        {producto.nombre}
                      </p>
                      <p className="text-xs text-muted">
                        {producto.codigo} · {formatMoney(producto.precio)} · stock{' '}
                        {producto.stock}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => agregar(producto)}
                      disabled={producto.stock <= 0}
                      className="shrink-0 rounded-lg border border-primary/20 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Agregar
                    </button>
                  </li>
                ))}
                {filtrados.length === 0 && (
                  <li className="px-3 py-4 text-sm text-muted">
                    No hay productos que coincidan.
                  </li>
                )}
              </ul>
            </div>

            <div className="rounded-xl border border-black/5">
              <div className="flex items-center justify-between border-b border-black/5 p-3">
                <p className="text-sm font-semibold text-text">Carrito</p>
                <p className="text-sm font-semibold text-primary">{formatMoney(total)}</p>
              </div>
              <ul className="max-h-64 overflow-y-auto">
                {Object.entries(carrito).length === 0 ? (
                  <li className="px-3 py-4 text-sm text-muted">
                    Agrega productos desde la lista.
                  </li>
                ) : (
                  Object.entries(carrito).map(([id, cantidad]) => {
                    const producto = productos.find((item) => item.id === Number(id))
                    if (!producto) return null
                    return (
                      <li
                        key={id}
                        className="flex items-center justify-between gap-3 border-b border-black/5 px-3 py-2 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text">
                            {producto.nombre}
                          </p>
                          <p className="text-xs text-muted">
                            {formatMoney(producto.precio)} c/u
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto, cantidad - 1)}
                            className="h-7 w-7 rounded border border-black/10 text-text hover:bg-bg"
                            aria-label={`Quitar uno de ${producto.nombre}`}
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-sm font-medium">
                            {cantidad}
                          </span>
                          <button
                            type="button"
                            onClick={() => cambiarCantidad(producto, cantidad + 1)}
                            disabled={cantidad >= producto.stock}
                            className="h-7 w-7 rounded border border-black/10 text-text hover:bg-bg disabled:opacity-50"
                            aria-label={`Agregar uno de ${producto.nombre}`}
                          >
                            +
                          </button>
                        </div>
                      </li>
                    )
                  })
                )}
              </ul>
            </div>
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
              type="button"
              onClick={() => void handleSubmit()}
              disabled={guardando}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando ? 'Creando…' : 'Crear pedido'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

const inputClass =
  'mt-1 w-full rounded-lg border border-black/10 bg-surface px-3 py-2 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/25 focus:outline-none'
