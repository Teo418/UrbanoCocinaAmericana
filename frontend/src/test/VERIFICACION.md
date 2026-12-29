# Verificación del frontend

## Rediseño (diciembre de 2026)

La interfaz actual reemplaza la identidad, la portada y la navegación que
describen las fases anteriores, que quedan más abajo como historial. Los eventos
ya no aparecen en la web ni en administración; la API los conserva.

Se recorrió en Chromium, sobre la demo sin backend, en claro y oscuro: agregar y
quitar platos, registro desde el pedido, pedido con delivery, reserva empezada
sin cuenta, foto, moderación, pedido completado y reserva confirmada. No hubo
errores de consola ni desbordamiento horizontal a 320, 360, 390, 768, 1000 y
1280 px, tampoco con nombres muy largos, precios enormes y 99 unidades. Los
textos superan 6:1 de contraste en ambos modos.

No se probó con lector de pantalla, dispositivos físicos, Firefox ni Safari.

# Fase 6: accesibilidad e integración del frontend

## Alcance

Se revisaron la portada, las secciones Sobre nosotros y Galería, la carta
pendiente y el flujo completo de reservas. La identidad del boceto y sus
justificaciones se conserva: Bebas Neue, Inter y la paleta carbón, naranja
y amarillo. La advertencia del detector sobre el uso de Inter no se aplica
como cambio de fuente, porque está indicada en el documento de diseño.

## Correcciones

- Elegir nuevamente la sección actual cierra el menú y lleva el foco al
  contenido, incluso cuando el hash no cambia.
- El enlace para saltar al contenido también desplaza la vista hacia él.
- Solicitar otra reserva lleva el foco al primer campo del nuevo formulario.
- El encabezado permite distribuir sus elementos en varias líneas y limita
  su altura en pantallas bajas. Su altura real determina el espacio necesario
  para enfocar contenido sin ocultarlo detrás del encabezado.
- La distribución de botones, marca, footer, estados y acciones se adapta a
  texto ampliado. Los detalles de una reserva usan una columna en móvil.
- Los controles del formulario dejan espacio al desplazarse para mostrar su
  etiqueta y su indicador de foco.
- Las notificaciones de un modal tienen una zona propia, con desplazamiento
  si hace falta, y no se superponen a los botones de confirmación.
- En colores forzados, botones, diálogos y notificaciones conservan bordes
  visibles y el foco usa el color de resaltado del sistema.
- Los tests esperan la aparición asíncrona de la notificación del 404 y de
  errores de consulta, en lugar de asumir que aparece junto al texto de error.

## Pruebas automatizadas

Desde `frontend/`:

```bash
npm test
npm run build
```

Las pruebas cubren navegación y foco de ruta, labels y descripciones de
errores, bloqueo de envíos duplicados, confirmación y errores al eliminar,
carga, vacíos, filtros, detalle, creación y edición. Las consultas usan
respuestas HTTP simuladas con el mismo formato que la API.

Las regresiones de accesibilidad agregadas comprueban:

- foco al volver a elegir Inicio, Sobre nosotros o Galería;
- foco al empezar otra solicitud de reserva;
- notificaciones exitosas con `role="status"` y errores con `role="alert"`;
- permanencia de errores hasta cerrarlos;
- pausa del tiempo de lectura por puntero, foco y pestaña oculta;
- notificaciones dentro del diálogo y su conservación al cerrarlo;
- restauración del desplazamiento al cerrar o desmontar un diálogo.

JSDOM no implementa la capa modal nativa. Las pruebas de componentes usan
la adaptación de `setup.js`; el aislamiento y la restauración reales del
foco se comprobaron aparte en Chromium.

## Revisión en navegador

La revisión original de la fase 6 se ejecutó en Chromium con una API Express
temporal y datos de prueba en memoria. Desde la fase 7, el backend usa SQLite;
las pruebas de persistencia usan archivos temporales aislados. Se comprobó:

| Escenario | Resultado observado |
| --- | --- |
| Crear, consultar, editar y eliminar con la API real | Recorrido completo correcto |
| Anchos de 320, 390, 768 y 1440 px | Sin desbordamiento horizontal de la página |
| Tamaño base de texto ampliado de 16 a 32 px en esos anchos | Sin desbordamiento en portada, formulario, gestión y carta |
| Tab y Enter desde el inicio | El enlace de salto es accesible y enfoca el contenido |
| Atrás y adelante del navegador | Cambian la pantalla y enfocan su contenido |
| Formulario incompleto | Foco en el primer error y descripción asociada al campo |
| Conexión fallida al consultar y posterior reintento | Error visible y recuperación del listado |
| Eliminación fallida | Conserva el registro y muestra el error dentro del diálogo |
| Tab y Escape en los diálogos | El foco permanece en el modal y vuelve al botón de apertura al cerrar |
| Móvil con toque sintetizado | Funcionan las acciones del formulario y la apertura del diálogo |
| Movimiento reducido emulado | El contenido y los estados siguen disponibles sin animación |
| Colores forzados emulados | Controles y foco siguen presentes |
| Árbol de accesibilidad de Chromium | Se conservan la tabla y los encabezados, también en móvil |
| Colores de texto y superficies del tema | Los ocho pares comprobados superan 4,5:1; el mínimo es 4,81:1 |

Esto documenta los casos revisados; no constituye una certificación de WCAG.
No se probó con un lector de pantalla real, dispositivos físicos, Firefox
ni Safari. El toque, los colores forzados y el movimiento reducido se
comprobaron mediante emulación en Chromium.

## Cómo repetir la revisión manual

1. Iniciá backend y frontend como indica el README del repositorio.
2. Desde la portada, usá Tab y Enter para saltar al contenido y navegar. En
   móvil, abrí el menú y elegí dos veces la misma sección.
3. Abrí `#/reservar`, enviá el formulario incompleto y verificá el foco,
   las etiquetas y las descripciones de error. Completalo y enviá una reserva.
   Elegí «Solicitar otra reserva» y comprobá el foco en Fecha.
4. En `#/reservas`, filtrá, abrí el detalle, cerralo con Escape y editá la
   reserva. Abrí Eliminar, cancelá y luego repetí confirmando la eliminación.
5. Para comprobar una conexión fallida, detené el backend y presioná
   Actualizar. Volvé a iniciarlo y elegí Volver a intentar. Las reservas
   deben conservarse si se usa el mismo archivo SQLite en ambos arranques.
6. Repetí en escritorio y móvil, ampliá el texto al 200% y activá las
   preferencias de movimiento reducido y colores forzados del navegador.

## Ampliación: cuentas, carta, pedidos y moderación

La versión actual reemplaza los avisos de funciones pendientes por flujos con API.
La revisión anterior describe la versión de reservas sin cuentas; el número de
cliente ahora se toma de la sesión. Para repetir los recorridos actuales:

1. Crear administrador con `npm run admin:create` y cargar opcionalmente la demo.
2. Registrar dos clientes. Verificar que cada uno ve solamente sus reservas,
   pedidos y fotos, y que no puede abrir administración.
3. Desde administración crear categoría y producto, marcarlo destacado y cargar
   una imagen. Consultar carta y portada; comprobar precios en pesos.
4. Agregar productos al carrito. Recargar y comprobar conservación. Confirmar
   retiro; configurar delivery, probar dirección y costo; revisar el detalle.
5. Cambiar un precio antes de confirmar otro carrito. Debe pedir actualización
   y una nueva confirmación. Cancelar pendientes y verificar estados finales.
6. Solicitar una reserva, confirmarla desde administración y editarla como
   cliente: debe volver a pendiente. Probar cancelación y restricciones de fecha.
7. Subir una foto como cliente y comprobar que no aparece públicamente hasta
   aprobarla. Rechazar otra y probar eliminación con confirmación.
8. Crear un evento borrador, publicarlo y cancelarlo. Comprobar la agenda pública.
9. Reiniciar el backend: sesiones, registros e imágenes deben conservarse.
10. Repetir con teclado, Escape, móvil y texto ampliado.

En Chromium se ejecutó un recorrido con API real y una base temporal: registro,
creación administrativa de categoría y producto, carrito, pedido, detalle,
reserva y envío de foto. Se comprobó la portada a 320, 390, 768 y 1440 px sin
desbordamiento horizontal. Las pruebas HTTP automatizadas cubren moderación,
permisos y cambios de precio. No se repitió toda la matriz histórica de colores
forzados, lector de pantalla, Safari o Firefox para las pantallas nuevas.
