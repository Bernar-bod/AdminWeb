import { http } from './http'
import type { OrderSummary } from './orders'

export type VentaDia = {
  fecha: string
  total: string
  pagos: number
}

export type ResumenVentas = {
  hoy: string
  semana: string
  mes: string
  desde: string
  hasta: string
  total_periodo: string
  serie: VentaDia[]
}

export type ProductoRotacion = {
  producto_id: number
  codigo: string
  nombre: string
  cantidad: number
  total: string
}

export type Rotacion = {
  mas_vendidos: ProductoRotacion[]
  baja_rotacion: ProductoRotacion[]
}

export type CuentasPorCobrar = {
  total: string
  cantidad: number
  pedidos: (OrderSummary & { fecha_vencimiento?: string | null })[]
}

export async function fetchSales(dias = 14): Promise<ResumenVentas> {
  const { data } = await http.get<ResumenVentas>('/reportes/ventas', {
    params: { dias },
  })
  return data
}

export async function fetchRotation(limite = 8): Promise<Rotacion> {
  const { data } = await http.get<Rotacion>('/reportes/productos', {
    params: { limite },
  })
  return data
}

export async function fetchReceivables(): Promise<CuentasPorCobrar> {
  const { data } = await http.get<CuentasPorCobrar>(
    '/reportes/cuentas-por-cobrar',
  )
  return data
}
