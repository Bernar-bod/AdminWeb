import { estadoLabel, type OrderStatus } from '../lib/orders'

const ESTILOS: Record<OrderStatus, string> = {
  pendiente: 'bg-warning/10 text-warning',
  confirmado: 'bg-primary-soft text-primary-dark',
  preparado: 'bg-primary/10 text-primary',
  entregado: 'bg-success/10 text-success',
  cancelado: 'bg-danger/10 text-danger',
}

export default function OrderStatusBadge({ estado }: { estado: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${ESTILOS[estado]}`}
    >
      {estadoLabel(estado)}
    </span>
  )
}
