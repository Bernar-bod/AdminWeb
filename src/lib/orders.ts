import { http } from './http'

export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'preparado'
  | 'entregado'
  | 'cancelado'

export type MetodoPago = 'efectivo' | 'transferencia' | 'deposito'

export type OrderSummary = {
  id: number
  estado: OrderStatus
  total: string
  total_pagado: string
  saldo: string
  created_at: string
  items: number
  cliente_id: number
  cliente_nombre: string | null
}

export type OrderItem = {
  producto_id: number
  codigo: string
  nombre: string
  cantidad: number
  precio_unitario: string
  subtotal: string
  foto_url: string | null
}

export type OrderPayment = {
  id: number
  monto: string
  metodo: MetodoPago
  referencia: string | null
  created_at: string
  usuario_id: number
  usuario_nombre: string | null
}

export type OrderDetail = OrderSummary & {
  updated_at: string
  vendedor_id: number | null
  vendedor_nombre: string | null
  detalles: OrderItem[]
  pagos: OrderPayment[]
}

export type CashClose = {
  fecha: string
  total: string
  cantidad_pagos: number
  por_metodo: Record<string, string>
}

export type PaymentInput = {
  monto: string
  metodo: MetodoPago
  referencia?: string | null
}

export type OrderCreateInput = {
  cliente_id: number
  items: { producto_id: number; cantidad: number }[]
  fecha_vencimiento?: string | null
}

export const ESTADOS: { value: OrderStatus; label: string }[] = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'preparado', label: 'Preparado' },
  { value: 'entregado', label: 'Entregado' },
  { value: 'cancelado', label: 'Cancelado' },
]

export function estadoLabel(estado: OrderStatus): string {
  return ESTADOS.find((item) => item.value === estado)?.label ?? estado
}

export function metodoLabel(metodo: MetodoPago): string {
  switch (metodo) {
    case 'efectivo':
      return 'Efectivo'
    case 'transferencia':
      return 'Transferencia'
    case 'deposito':
      return 'Depósito'
  }
}

/** Fecha corta en formato colombiano. */
export function formatDate(value: string | null | undefined): string {
  if (!value) return '—'
  const fecha = new Date(value)
  if (Number.isNaN(fecha.getTime())) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(fecha)
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const fecha = new Date(value)
  if (Number.isNaN(fecha.getTime())) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(fecha)
}

export async function fetchOrders(
  params: { estado?: OrderStatus; con_saldo?: boolean } = {},
): Promise<OrderSummary[]> {
  const { data } = await http.get<OrderSummary[]>('/pedidos', { params })
  return data
}

export async function createOrder(input: OrderCreateInput): Promise<OrderDetail> {
  const { data } = await http.post<OrderDetail>('/pedidos', {
    cliente_id: input.cliente_id,
    items: input.items,
    fecha_vencimiento: input.fecha_vencimiento || null,
  })
  return data
}

export async function updateOrderDueDate(
  id: number,
  fecha_vencimiento: string | null,
): Promise<OrderDetail> {
  const { data } = await http.patch<OrderDetail>(`/pedidos/${id}/vencimiento`, {
    fecha_vencimiento,
  })
  return data
}

export async function fetchOrder(id: number): Promise<OrderDetail> {
  const { data } = await http.get<OrderDetail>(`/pedidos/${id}`)
  return data
}

export async function confirmOrder(id: number): Promise<OrderDetail> {
  const { data } = await http.post<OrderDetail>(`/pedidos/${id}/confirmar`)
  return data
}

export async function changeOrderStatus(
  id: number,
  estado: 'preparado' | 'entregado' | 'cancelado',
): Promise<OrderDetail> {
  const { data } = await http.post<OrderDetail>(`/pedidos/${id}/estado`, { estado })
  return data
}

export async function registerPayment(
  id: number,
  input: PaymentInput,
): Promise<OrderDetail> {
  const { data } = await http.post<OrderDetail>(`/pedidos/${id}/pagos`, {
    monto: input.monto,
    metodo: input.metodo,
    referencia: input.referencia?.trim() || null,
  })
  return data
}

export async function fetchCashClose(fecha?: string): Promise<CashClose> {
  const { data } = await http.get<CashClose>('/pagos/cierre', {
    params: fecha ? { fecha } : undefined,
  })
  return data
}

/** Mensaje de error del backend listo para mostrar. */
/** Descarga el comprobante PDF de un pago (RF-17). */
export async function downloadReceipt(pagoId: number): Promise<void> {
  const { data } = await http.get<Blob>(`/pagos/${pagoId}/comprobante`, {
    responseType: 'blob',
  })
  const url = URL.createObjectURL(data)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = `comprobante-${pagoId}.pdf`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(url)
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  const detail = (
    error as { response?: { data?: { detail?: unknown } } } | undefined
  )?.response?.data?.detail
  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }
  return fallback
}
