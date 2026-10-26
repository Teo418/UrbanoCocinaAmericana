# Urbano Cocina Americana

Proyecto web con backend en Node.js/Express y frontend en React en desarrollo.

## Estructura

```text
backend/       API de reservas en Express
frontend/src/  Componentes y páginas de React en desarrollo
```

Las dependencias se instalan con npm dentro de cada proyecto. Las carpetas
`node_modules/` están excluidas de Git; los archivos `package.json` y
`package-lock.json` del backend se conservan para poder reinstalarlas.

## Requisitos

- Node.js y npm instalados.

## Ejecutar el backend en local

1. Abrí una terminal en `backend/` e instalá las dependencias:

   ```bash
   cd backend
   npm ci
   ```

2. Iniciá el backend en modo desarrollo:

   ```bash
   npm run dev
   ```

   El servidor queda disponible en `http://localhost:3001`.

Para detener el servidor, usá `Ctrl+C` en su terminal.

La API expone el CRUD de reservas en `/api/reservas`. Actualmente guarda los
datos en memoria: las reservas se pierden al reiniciar el servidor.

## Estado del frontend

La carpeta `frontend/src` contiene componentes y páginas parciales. Todavía
faltan la configuración de Vite, las dependencias y los puntos de entrada,
por lo que el frontend aún no se puede ejecutar. Su configuración corresponde
al próximo ítem del plan de desarrollo.
