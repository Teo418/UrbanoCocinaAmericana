# Urbano Cocina Americana

Aplicación web con frontend en React/Vite y backend en Node.js/Express.

## Requisitos

- Node.js y npm instalados.

## Ejecutar en local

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

3. En otra terminal, instalá las dependencias del frontend e iniciá Vite:

   ```bash
   cd frontend
   npm ci
   npm run dev
   ```

4. Abrí `http://localhost:5173` en el navegador. Vite reenvía las solicitudes `/api` al backend en `http://localhost:3001`.

Para detener cualquiera de los servidores, usá `Ctrl+C` en su terminal.

## Comandos del frontend

Desde `frontend/`:

- `npm test`: ejecuta las pruebas.
- `npm run build`: genera la versión de producción en `frontend/dist/`.
- `npm run preview`: sirve localmente la última compilación.

## Configuración opcional

El proxy de desarrollo apunta por defecto a `http://localhost:3001`. Para usar otro destino, definí `API_PROXY_TARGET` en el entorno antes de iniciar Vite. También se puede establecer `VITE_API_URL` para cambiar la URL base de la API del frontend; por defecto es `/api`.