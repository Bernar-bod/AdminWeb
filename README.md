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

## Estado (Día 1)

Esqueleto visual y base técnica:

- Login contra `POST /auth/login`, con manejo de error de red ("No se pudo conectar con el servidor").
- Layout con sidebar, topbar y rutas protegidas.
- Dashboard con datos de ejemplo (se conectarán en el Día 4).
- Productos: vista vacía; alta de productos disponible en el Día 4.
- Inventario, pedidos y reportes marcados como "Próximamente".

## Marca

El logo se busca en `public/brand/logo.png` o `public/brand/logo.svg`. Si el archivo
no existe, se muestra el monograma con el texto "PaperControl" como respaldo.
