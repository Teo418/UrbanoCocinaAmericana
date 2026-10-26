# Urbano Cocina Americana

Proyecto web con backend en Node.js/Express y frontend en React en desarrollo.

## Estructura

```text
backend/       API de reservas en Express
frontend/      Aplicación React con Vite
frontend/src/  Código de la aplicación y pruebas
```

Las dependencias se instalan con npm dentro de cada proyecto. Las carpetas
`node_modules/` están excluidas de Git; los archivos `package.json` y
`package-lock.json` de cada proyecto se conservan para poder reinstalarlas.

## Requisitos

- Node.js 24.14 o superior y npm instalados.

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

## Ejecutar el frontend en local

En otra terminal, desde la raíz del repositorio:

```bash
cd frontend
npm ci
npm run dev
```

Abrí `http://localhost:5173`. Para detener Vite, usá `Ctrl+C`.
El frontend puede arrancar sin el backend: por ahora muestra una pantalla
inicial. Las páginas y componentes existentes se integrarán en los próximos
ítems, junto con los servicios, utilidades e identidad visual.

## Comandos del frontend

Desde `frontend/`:

- `npm run dev`: inicia Vite en el puerto 5173.
- `npm test`: ejecuta las pruebas con Vitest y React Testing Library.
- `npm run test:watch`: vuelve a ejecutar las pruebas al modificar archivos.
- `npm run build`: genera la versión de producción en `frontend/dist/`.
- `npm run preview`: muestra la última compilación en `http://localhost:4173`.

Los puertos son fijos: si están ocupados, Vite muestra un error en vez de
elegir otro puerto automáticamente.

## Proxy de desarrollo

Vite reenvía las solicitudes `/api` al backend en `http://localhost:3001`,
conservando la ruta. Por ejemplo, `/api/reservas` llega a
`http://localhost:3001/api/reservas`.

Para usar otro destino, copiá `frontend/.env.example` a `frontend/.env`,
ajustá `API_PROXY_TARGET` y reiniciá Vite. También podés definir esa variable
en la terminal antes de iniciar el frontend. Este proxy se utiliza durante
el desarrollo; un despliegue de producción necesitará su propia configuración
para conectar la API.
