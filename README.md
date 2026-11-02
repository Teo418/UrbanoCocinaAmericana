
# Urbano Cocina Americana

Proyecto web con backend en Node.js/Express y frontend en React en desarrollo.

## Estructura

```text
backend/       API de reservas en Express y persistencia SQLite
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

La API expone el CRUD de reservas en `/api/reservas`. Las reservas se guardan
en SQLite y se conservan al detener y volver a iniciar el servidor.

## Base de datos SQLite

El backend usa el módulo `node:sqlite` incluido en Node.js 24.14, sin instalar
un servidor de base de datos ni agregar dependencias de npm. Al arrancar,
crea automáticamente `backend/data/urbano.sqlite` y aplica las migraciones
SQL de `backend/src/database/migrations/`. Las migraciones ya aplicadas no
se repiten ni borran reservas.

La primera base se crea vacía. Los registros que sólo existían en el arreglo
en memoria de las fases anteriores no se recuperan automáticamente.

Para usar otro archivo, copiá `backend/.env.example` a `backend/.env` y
modificá `DATABASE_PATH`. Los comandos `npm start` y `npm run dev` cargan ese
archivo si existe. Las rutas relativas se interpretan desde `backend/`,
independientemente del directorio desde el que se ejecuta Node; también se
admiten rutas absolutas. Las variables definidas en la terminal tienen
prioridad sobre `.env`.

La conexión usa consultas parametrizadas y la tabla agrega restricciones
para fechas, horas, estados y enteros positivos. Los IDs se generan en SQLite
y no se reutilizan al eliminar la última reserva o reiniciar el servidor.
El formato JSON y las rutas de la API se mantienen, por lo que React usa los
mismos servicios.

El archivo de base de datos y sus archivos auxiliares están excluidos de Git;
las migraciones sí se versionan. Para hacer una copia simple, detené el backend
y copiá el archivo indicado por `DATABASE_PATH`. Al cerrar normalmente el
servidor se cierra también la conexión. No elimines la base para actualizar
el código.

En Node 24.14 puede aparecer `ExperimentalWarning` al importar SQLite; es
el aviso de esa versión del módulo y no impide ejecutar la aplicación.
Referencia: [documentación de SQLite en Node 24.14](https://nodejs.org/download/release/v24.14.0/docs/api/sqlite.html).

## Ejecutar el frontend en local

En otra terminal, desde la raíz del repositorio:

```bash
cd frontend
npm ci
npm run dev
```

Abrí `http://localhost:5173`. Para detener Vite, usá `Ctrl+C`.
El frontend puede arrancar sin el backend y muestra la portada basada en el
boceto original. Incluye navegación, presentación, carta pendiente, galería
ilustrativa y footer. La creación y gestión de reservas se conectan a la API;
para guardar o consultar reservas también debe estar ejecutándose el backend.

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

## Servicios y utilidades del frontend

Las peticiones HTTP se centralizan en `frontend/src/services/apiClient.js`.
Este cliente extrae `data` de las respuestas `{ success, data }` y lanza un
`ApiError` con `message` y `status` si una operación falla. Un fallo de
conexión tiene estado `0`; las cancelaciones conservan su error `AbortError`.

`reservasService.js` ofrece `getReservas`, `getReserva`, `createReserva`,
`updateReserva` y `deleteReserva`. Todas aceptan como último argumento un
objeto opcional `{ signal }` para cancelar una petición. No se realizan
peticiones a productos, fotos o eventos: sus endpoints todavía no existen.

Los servicios usan `VITE_API_URL`, cuyo valor predeterminado es `/api`.
Podés definir una URL completa que incluya `/api`, por ejemplo
`http://localhost:3001/api`. Una URL de otro origen requiere configurar
CORS en el backend; durante el desarrollo se recomienda usar el proxy.
Las variables `VITE_` son públicas y se incorporan al compilar el frontend.

En `frontend/src/utils` se encuentran la validación de reservas, la
conversión de campos numéricos al formato de la API, el formateo local de
fechas, horas y precios en pesos argentinos, los datos informativos del
boceto y los estados pendiente, confirmada y cancelada.

El hook `useAsyncResource(loader, fallbackMessage)` devuelve
`{ data, loading, error, reload }`. El `loader` recibe `{ signal }` y debe
ser una función estable, como un servicio exportado o una función creada
con `useCallback`. El hook cancela las consultas al desmontarse o cambiar
de recurso e ignora resultados de cargas anteriores. Las pantallas son
responsables de mostrar sus estados y notificaciones.

Para las nuevas reservas se valida que la fecha no sea anterior a hoy.
La edición permite fechas históricas; la cantidad de personas y el número
de cliente deben ser enteros positivos. La validación de React no reemplaza
la validación del backend.

## Portada e identidad visual

La portada respeta el orden del boceto y la identidad de
`Justificaciones de Diseño (1).docx`: carbón `#1A1A1A`, naranja `#E8571A`,
amarillo neón `#F5E642`, títulos Bebas Neue y textos Inter. Las fuentes y
las imágenes se alojan dentro de `frontend/src/assets`; sus fuentes y
licencias están documentadas en el README de esa carpeta.

La navegación usa rutas con hash: `#/`, `#/menu`, `#/nosotros` y `#/galeria`.
Las dos últimas enfocan y desplazan la vista hacia la sección correspondiente.
El encabezado conserva delivery y reserva visibles también en móvil.

La galería muestra material ilustrativo, permite recorrerlo y ampliarlo con
botones o flechas del teclado. Los diálogos se pueden cerrar con Escape.
Las animaciones respetan la preferencia de movimiento reducido y su ausencia
no oculta contenido.

Mientras faltan sus funcionalidades, carta, delivery, eventos y carga de fotos
ofrecen información clara sin realizar peticiones a endpoints inexistentes.

Como todavía no hay productos publicados, el bloque de destacados muestra
“La carta llega pronto” en lugar de tarjetas con nombres y precios inventados.
El footer conserva tres columnas y utiliza la tercera para navegación, porque
no hay teléfonos ni redes verificados. La marca tipográfica reemplaza el logo
pendiente sin atribuirle un registro de marca.

## Reservas: flujo de prueba

1. Con ambos servidores iniciados, abrí `http://localhost:5173/#/reservar`.
2. Elegí una fecha de hoy o posterior, una hora y una cantidad entera de
   personas. Usá el número de cliente asignado por el local; para una prueba
   local podés ingresar `1`, porque todavía no hay un recurso de clientes.
3. Enviá la solicitud: se muestra su número y estado **pendiente**. Esto no
   garantiza disponibilidad ni confirma automáticamente la mesa.
4. En `#/reservas` podés consultar, filtrar por número de reserva o cliente,
   fecha y estado, abrir el detalle, editar o eliminar con confirmación.
5. La edición usa `#/reservas/:id/editar` y permite modificar los datos y
   cambiar el estado a pendiente, confirmada o cancelada.

Los formularios conservan lo ingresado ante errores y bloquean envíos
duplicados durante la espera. Las consultas muestran carga, estados vacíos y
reintentos. Errores y operaciones exitosas usan las mismas notificaciones;
los errores permanecen hasta cerrarlos. Los diálogos tienen cierre con Escape
y mantienen las notificaciones accesibles dentro de la ventana modal. Mientras
se elimina, no se puede cerrar el diálogo ni volver a enviar la operación.

La API valida también las altas y actualizaciones: fechas y horas reales,
enteros positivos y estados admitidos. La actualización conserva campos no
enviados, admite fechas históricas e impide cambiar el ID. Los campos ajenos
al recurso no se guardan. El almacenamiento ahora es persistente en SQLite.
La gestión sigue siendo una demostración académica sin autenticación; no
publicar datos personales reales.

Pruebas de regresión: `npm test` desde `frontend/` y desde `backend/`.
La suite del frontend incluye el flujo de reservas con respuestas HTTP
simuladas. El backend prueba validaciones, restricciones de SQLite,
migraciones y persistencia al cerrar/reabrir la base y reiniciar procesos
HTTP. Las pruebas usan bases en memoria o archivos temporales aislados y no
abren ni limpian la base de desarrollo.

Para verificar la persistencia manualmente, creá una reserva desde React,
detené el backend con `Ctrl+C`, iniciá el mismo backend otra vez y actualizá
`#/reservas`. La reserva debe seguir allí. Repetí con una edición y con una
eliminación; el archivo configurado debe ser el mismo en todos los arranques.

## Accesibilidad y verificación del frontend

La fase 6 completa la revisión de teclado, foco, diálogos, notificaciones,
texto ampliado y errores de conexión. El encabezado mide su altura para no
ocultar el contenido enfocado; volver a elegir una sección y solicitar otra
reserva también ubican el foco en su destino.

Los escenarios comprobados, sus límites y los pasos para repetirlos están
en [la guía de verificación](frontend/src/test/VERIFICACION.md).
