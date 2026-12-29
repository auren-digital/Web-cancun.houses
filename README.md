# Web-cancun.houses

Sitio público de Cancun Houses: catálogo dinámico y solicitudes de reserva conectadas a la API independiente.

## Desarrollo y despliegue

Sitio estático, sin dependencias de build. `index.html` se sirve desde la raíz. El endpoint público de la API se configura en `config.js`; no poner credenciales en el frontend. Añadir el origen HTTPS del sitio a `FRONTEND_ORIGINS` del backend.

El catálogo no contiene propiedades de ejemplo: muestra las propiedades activas de la API. Las solicitudes quedan pendientes hasta la confirmación administrativa.
