# Bienvenido a casa, bienvenido a Cancún — Web oficial

Sitio público de reservaciones para las dos propiedades del proyecto: **Hornos** y **Lima**. No es un marketplace ni muestra alojamientos de terceros.

## Dirección de marca
- Símbolo: casa, ola y sol.
- Paleta: crema `#F7F5EF`, turquesa `#239A9B`, teal profundo `#167D89`, dorado `#D9B878` y azul profundo `#102E45`.
- Tipografías: Playfair Display para titulares y DM Sans para interfaz y lectura.
- Tono: cálido, directo, confiable y centrado en la estancia.

## Estructura
- `index.html`: portada, consulta de disponibilidad, dos fichas de propiedad, propuesta de valor y contacto.
- `styles.css`: sistema visual responsive.
- `app.js`: carga Hornos y Lima desde la API, consulta disponibilidad y envía solicitudes de reservación.
- `favicon.svg`: símbolo de marca.

## Integración con API Cancún Houses
Antes de `app.js`, define la URL pública de la API:

```html
<script>window.CANCUN_HOUSES_API = "https://TU-API-PUBLICA";</script>
<script src="app.js"></script>
```

El frontend utiliza:
- `GET /api/v1/properties`
- `GET /api/v1/availability?propertyId=...&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD`
- `POST /api/v1/bookings`

La API debe tener registradas las propiedades con slugs `hornos` y `lima`. El formulario crea solicitudes pendientes; la confirmación corresponde al equipo. No procesa pagos.

## Contenido pendiente de validar
Las imágenes de las fichas son fotografías de referencia, no fotografías confirmadas de las casas. Sustituirlas por las fotografías reales. También completar descripciones, amenidades, capacidad, tarifas, políticas y datos de contacto aprobados antes de publicar como información comercial definitiva.

## Publicación
Hosting estático compatible. No colocar credenciales privadas en el frontend. La publicación en Hostinger requiere configurar el destino de despliegue del repositorio y sus credenciales de hosting.
