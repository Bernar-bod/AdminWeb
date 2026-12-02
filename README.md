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

## Estado (Día 2)

- Login real contra `POST /auth/login`; solo administrador y vendedor pueden
  usar el panel (CA-02). Una cuenta de cliente es rechazada.
- Sesión en `localStorage` con token, nombre y rol; el topbar muestra el usuario
  y su rol.
- Dashboard conectado a la API: productos, unidades, valor del inventario y
  alertas de stock mínimo (CA-06).
- Productos: tabla real con búsqueda y filtro por categoría (CA-03); alta,
  edición y baja lógica solo para administrador (CA-04).
- Inventario: existencias, valor por producto y ajustes de entrada/salida/
  conteo físico, con registro en el kardex (RF-07, RF-09, RF-10).
- Pedidos y reportes quedan para las siguientes fases.

## Marca

El logo se busca en `public/brand/logo.png` o `public/brand/logo.svg`. Si el archivo
no existe, se muestra el monograma con el texto "PaperControl" como respaldo.
