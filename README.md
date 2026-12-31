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
- `config.js`: URL pública de la API (vacía hasta que exista un despliegue HTTPS verificado).
- `app.js`: navegación, consulta de propiedades, validación de disponibilidad y envío de solicitudes con nombre, correo, teléfono opcional y mensaje.
- `favicon.svg`: símbolo de marca.

## Integración con API Cancún Houses
Edita `config.js` y define la URL pública de la API (debe terminar en `/api/v1`):

```js
window.CANCUN_HOUSES_API = "https://TU-API-PUBLICA/api/v1";
```

El frontend utiliza:
- `GET /api/v1/properties`
- `GET /api/v1/availability?propertyId=...&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD`
- `POST /api/v1/bookings`

La API debe tener registradas las propiedades con slugs `hornos` y `lima`. El formulario consulta disponibilidad y crea solicitudes pendientes; la confirmación corresponde al equipo. No procesa pagos. Mientras `config.js` esté vacío, el formulario muestra claramente que la API no está conectada y no simula una reserva.

## Contenido pendiente de validar
Las imágenes de las fichas son fotografías de referencia, no fotografías confirmadas de las casas. Sustituirlas por las fotografías reales. También completar descripciones, amenidades, capacidad, tarifas, políticas y datos de contacto aprobados antes de publicar como información comercial definitiva.

## Publicación
Hosting estático compatible. No colocar credenciales privadas en el frontend. La publicación en Hostinger requiere configurar el destino de despliegue del repositorio y sus credenciales de hosting.


## Despliegue automático en Hostinger

El workflow `.github/workflows/deploy-hostinger.yml` valida las páginas y publica el sitio en cada push a `main`. Para activarlo, configura estos GitHub Actions Repository Secrets en Settings → Secrets and variables → Actions:

| Secret | Valor |
|---|---|
| `HOSTINGER_FTP_SERVER` | Host FTP de Hostinger, sin protocolo |
| `HOSTINGER_FTP_USERNAME` | Usuario FTP del sitio |
| `HOSTINGER_FTP_PASSWORD` | Contraseña FTP |
| `HOSTINGER_WEB_FTP_SERVER_DIR` | Directorio exclusivo del sitio público, por ejemplo `/public_html/` |

Usa un directorio distinto al del dashboard y al de cualquier otro proyecto. Si faltan secretos, el workflow omite la publicación sin intentar subir archivos. La URL de la API se configura por separado en `config.js`; no publiques credenciales privadas en ese archivo.
