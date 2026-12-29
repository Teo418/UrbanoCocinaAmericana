# Urbano Cocina Americana

Sitio React con API Express y persistencia SQLite. Usa los colores del logo (violeta y azul) y el amarillo de la carta impresa para pedir y reservar, con modo claro y oscuro. Reemplaza el boceto de `Justificaciones de Diseño (1).docx`.

## Preparación

Requiere Node.js 24.14 o superior. Instalá las dependencias con `npm ci` tanto en `backend/` como en `frontend/`.

Desde `backend/`:

```bash
npm run admin:create
npm run demo:seed
npm run dev
```

`admin:create` solicita nombre, email, teléfono y contraseña. No hay credenciales predeterminadas. La contraseña se solicita en terminal y no se imprime en los resultados; ejecutá el comando en una terminal privada. `demo:seed` es opcional: agrega productos y un evento ficticios identificados como demostración. Si ya existe la categoría Demostración, no modifica datos.

Desde `frontend/`, en otra terminal:

```bash
npm run dev
```

Abrí `http://localhost:5173`. La API escucha en el puerto 3001. Los puertos de Vite son fijos; detené los procesos con Ctrl+C.

Para reinstalar una copia anterior a las cuentas, detené el backend y ejecutá `npm run db:reset` desde `backend/`. Solicita escribir `REINICIAR`, guarda un respaldo SQLite y conserva las imágenes anteriores en una carpeta de respaldo antes de crear la base vacía. Después recreá el administrador y, si querés, cargá la demo. No se borra información al arrancar. Si actualizás sin reiniciar datos, las reservas anteriores a las cuentas permanecen visibles solo para administración.

## Demo sin backend

La rama `demo` publica en Vercel una versión que corre entera en el navegador. Con `VITE_DEMO_MODE=true`, `apiRequest` usa `frontend/src/demo/demoApi.js` en lugar de la API y guarda los datos en `localStorage`: cada navegador tiene los suyos y no se comparten.

Desde `frontend/`, `npm run dev:demo` la abre en `http://localhost:5173`. Administración de prueba: `admin@urbano.demo` / `urbano-demo`. La carta del local está en `src/demo/carta.js` y los demás datos de muestra, en `src/demo/seed.js`.

`frontend/vercel.json` fuerza el modo demo en Vercel; no lo lleves a `main` si vas a publicar ahí el sitio real.

## Funciones

- **Público:** portada con la carta por categoría, el pedido a la vista, happy hour, reserva, sedes y galería con ampliación y teclado. La API conserva los eventos, pero la web no los muestra.
- **Cuenta:** registro con nombre, email, teléfono y contraseña, inicio y cierre de sesión. No incluye emails, recuperación de contraseña ni pagos online.
- **Sedes:** la reserva y el retiro piden elegir una. El delivery no: el local decide desde cuál sale. Cada reserva y pedido guarda una copia del nombre, así el historial no cambia si la sede se renombra o se elimina.
- **Happy hour:** se muestra en la portada como información. No descuenta en los pedidos online.
- **Reservas:** se completan sin cuenta y se confirman al ingresar, sin perder los datos. Cada cliente consulta, solicita, edita y cancela sus reservas futuras no canceladas. Una edición vuelve a pendiente. Administración puede confirmar, editar y eliminar con confirmación.
- **Pedidos:** carrito conservado en el navegador, retiro o delivery con dirección y costo fijo, pago al recibir o retirar. Los estados son pendiente, completado y cancelado. El cliente cancela pendientes; administración completa o cancela pendientes. Los estados finales no se reabren.
- **Fotos:** clientes autenticados suben JPG, PNG o WebP de hasta 5 MB y consultan su estado. Administración aprueba, rechaza o elimina con confirmación. Los archivos pendientes no son públicos.
- **Administración:** gestión de categorías, productos, imágenes, disponibilidad, destacados, fotos, reservas, pedidos, sedes e información del local.

Ingresá con el administrador y abrí **Administración**. Creá categorías antes que productos. Los precios se ingresan en pesos; la API y SQLite almacenan centavos enteros. Los productos no se eliminan físicamente: desmarcá Disponible para conservar los pedidos históricos. No se eliminan categorías con productos asociados.

En **Sedes**, cargá el nombre y la dirección de cada una; siempre queda al menos una. En **Datos del local**, configurá horarios (los mismos para todas), contacto, happy hour, costo y cobertura. El delivery permanece deshabilitado mientras falten costo o cobertura. La cobertura se informa al cliente; no se calculan distancias ni se valida geográficamente la dirección. Retiro siempre está disponible.

El backend calcula el total y guarda una copia de precios, nombres, dirección y costo de entrega en cada pedido. Si cambia un precio, la disponibilidad o el costo de delivery, la interfaz pide actualizar el carrito y confirmar nuevamente. Un fallo al guardar conserva el carrito.

## Organización y API

```text
backend/src/    rutas, servicios, repositorios, migraciones y pruebas
frontend/src/   assets, components, pages, services, utils, styles y pruebas
```

El código de React permanece dentro de `frontend/src`. Las peticiones se centralizan en `services/apiClient.js`, `reservasService.js` y `siteService.js`. Los errores y éxitos utilizan el mismo sistema de notificaciones. Los formularios, consultas y diálogos contemplan espera, errores, reintentos y confirmaciones.

La API usa `{ success: true, data }` y `{ success: false, message }`:

| Recurso | Operaciones |
| --- | --- |
| `/api/auth/registro`, `/api/auth/login`, `/api/auth/logout` | POST |
| `/api/auth/me` | GET, sesión actual o null |
| `/api/categorias` | GET público, POST administrativo; PUT/DELETE por ID |
| `/api/productos` | GET público, POST administrativo; PUT por ID |
| `/api/productos/:id/imagen` | POST administrativo multipart |
| `/api/reservas` | GET/POST autenticados; GET/PUT por ID; DELETE administrativo |
| `/api/pedidos` | GET/POST autenticados; GET/PUT por ID |
| `/api/eventos` | GET público; POST, PUT/DELETE por ID administrativos |
| `/api/fotos` | GET público, POST autenticado multipart; PUT/DELETE administrativos |
| `/api/fotos?propias=1` | GET de fotos del cliente |
| `/api/imagenes/:archivo` | GET, con permisos para fotos sin aprobar |
| `/api/configuracion` | GET público (incluye las sedes), PUT administrativo |
| `/api/sedes` | POST administrativo; PUT/DELETE por ID |

Los clientes no pueden elegir el propietario de sus operaciones enviando otro identificador. Las sesiones duran siete días, se almacenan mediante tokens hasheados en SQLite y cookies HTTP-only. Las contraseñas usan scrypt con sal aleatoria. Los permisos se verifican en la API; los roles no se asignan desde el registro público.

## Configuración y persistencia

Copiá los archivos `.env.example` si necesitás cambiar valores.

- `DATABASE_PATH`: archivo SQLite; predeterminado `backend/data/urbano.sqlite`. Las rutas relativas parten de `backend/`.
- `UPLOAD_DIR`: directorio de imágenes; predeterminado `backend/data/uploads`. Para pruebas usá una ruta absoluta temporal.
- `FRONTEND_ORIGIN`: origen adicional admitido para operaciones de escritura; predeterminado `http://localhost:5173`.
- `API_PROXY_TARGET`: destino del proxy de Vite; predeterminado `http://localhost:3001`.
- `VITE_API_URL`: base pública de la API; predeterminado `/api`.

Se recomienda el proxy de Vite y acceso por el mismo origen. No hay configuración CORS para despliegues separados. Este trabajo incluye ejecución local; no incluye hosting. En producción las cookies requieren HTTPS.

SQLite y las imágenes se conservan al reiniciar y se excluyen de Git. Las migraciones están versionadas. Para respaldar el sistema completo, detené el backend y copiá la base configurada y la carpeta de imágenes. No borres la base para actualizar código.

## Verificación

En `backend/`: `npm test`.

En `frontend/`: `npm test` y `npm run build`. `npm run test:watch` mantiene las pruebas activas; `npm run preview` sirve la compilación en el puerto 4173.

Las pruebas HTTP usan bases y archivos temporales, comprueban permisos entre cuentas, precios históricos, entrega, cambios de estado, publicación de eventos, moderación de imágenes y persistencia entre procesos. No limpian la base de desarrollo.

Los recorridos y límites de la revisión visual se documentan en [la guía de verificación](frontend/src/test/VERIFICACION.md). Fuentes, licencias y material ilustrativo están documentados en `frontend/src/assets/README.md`.
