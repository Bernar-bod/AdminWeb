# PaperControl Móvil — AdminWeb

Interfaz web de administración de **PaperControl Móvil**.

- **Alcance:** apoyo al rol administrador (productos, inventario, pedidos y reportes).
- **Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4 + React Router v7 + Axios.

## Requisitos

- Node.js 20.19+ (probado con Node 25.9.0)
- npm 10+

## Puesta en marcha

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # verificación de tipos + build de producción
npm run preview  # sirve el build en http://localhost:5173
```

## Variables de entorno

Copiar `.env.example` a `.env.development` (o `.env`) y ajustar la URL de la API:

```
VITE_API_URL=http://localhost:8000/api/v1
```

## Estado (Día 4)

- Login real contra `POST /auth/login`; solo administrador y vendedor pueden
  usar el panel (CA-02). Una cuenta de cliente es rechazada.
- Sesión en `localStorage` con token, nombre y rol; el topbar muestra el usuario
  y su rol.
- Dashboard conectado a la API: productos, unidades, valor del inventario,
  pedidos pendientes, caja del día y alertas de stock mínimo (CA-06).
- Productos: tabla real con búsqueda y filtro por categoría (CA-03); alta,
  edición y baja lógica solo para administrador (CA-04).
- Inventario: existencias, valor por producto y ajustes de entrada/salida/
  conteo físico, con registro en el kardex (RF-07, RF-09, RF-10).
- Pedidos: creación para un cliente, confirmación con descuento de stock,
  cambios de estado, pagos/abonos, fecha de vencimiento y cierre de caja diario
  con selector de fecha (RF-11 a RF-16, RF-18).
- Reportes: ventas de hoy/semana/mes con gráfico de 14 días, productos más
  vendidos y de baja rotación, y cuentas por cobrar (RF-22, RF-23, RF-24).
- Usuarios: creación y edición de cuentas, roles y estado; el vendedor solo ve
  clientes y no puede gestionar cuentas (RF-02).
- Comprobantes: desde el detalle de un pedido se descarga el PDF de cada pago
  (RF-17).

## Marca

El logo se busca en `public/brand/logo.png` o `public/brand/logo.svg`. Si el archivo
no existe, se muestra el monograma con el texto "PaperControl" como respaldo.
