import { http } from './http'

export type Product = {
  id: number
  codigo: string
  nombre: string
  descripcion: string | null
  categoria: string
  precio: string
  stock: number
  stock_minimo: number
  proveedor: string | null
  foto_url: string | null
  activo: boolean
  bajo_stock: boolean
  created_at: string
}

export type InventoryItem = Product & {
  valor_stock: string
}

export type InventorySummary = {
  total_productos: number
  unidades: number
  valor_total: string
  productos_bajo_stock: number
}

export type ProductInput = {
  codigo: string
  nombre: string
  descripcion?: string | null
  categoria: string
  precio: string
  stock?: number
  stock_minimo?: number
  proveedor?: string | null
  foto_url?: string | null
}

export type StockMovementInput = {
  tipo: 'entrada' | 'salida' | 'ajuste'
  cantidad: number
  motivo?: string | null
}

/** Formato de moneda colombiano: $ 12.500,00 */
export function formatMoney(value: string | number): string {
  const numero = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numero)) return '—'
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numero)
}

export async function fetchProducts(params: {
  q?: string
  categoria?: string
} = {}): Promise<Product[]> {
  const { data } = await http.get<Product[]>('/productos', { params })
  return data
}

export async function fetchCategories(): Promise<string[]> {
  const { data } = await http.get<string[]>('/productos/categorias')
  return data
}

export async function createProduct(input: ProductInput): Promise<Product> {
  const { data } = await http.post<Product>('/productos', input)
  return data
}

export async function updateProduct(
  id: number,
  input: Partial<ProductInput>,
): Promise<Product> {
  const { data } = await http.put<Product>(`/productos/${id}`, input)
  return data
}

export async function deleteProduct(id: number): Promise<void> {
  await http.delete(`/productos/${id}`)
}

export async function fetchInventory(params: {
  q?: string
  solo_bajo_stock?: boolean
} = {}): Promise<InventoryItem[]> {
  const { data } = await http.get<InventoryItem[]>('/inventario', { params })
  return data
}

export async function fetchInventorySummary(): Promise<InventorySummary> {
  const { data } = await http.get<InventorySummary>('/inventario/resumen')
  return data
}

export async function fetchStockAlerts(): Promise<InventoryItem[]> {
  const { data } = await http.get<InventoryItem[]>('/inventario/alertas')
  return data
}

export async function adjustStock(
  productId: number,
  input: StockMovementInput,
): Promise<void> {
  await http.post(`/productos/${productId}/ajustes`, input)
}
