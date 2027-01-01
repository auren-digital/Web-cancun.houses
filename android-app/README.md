# Bienvenido a casa — App de huéspedes

Proyecto Android nativo (Kotlin) que presenta la web pública dentro de una WebView segura. Conserva el flujo de navegación, consulta de disponibilidad y solicitud de reservación que ya consume la API de Cancún Houses; no duplica lógica de negocio ni guarda credenciales en el dispositivo.

## Identificador
- Paquete: `mx.bienvenidoacancun.app`
- Versión inicial: `1.0.0` (versionCode 1)
- Android mínimo: 6.0 (API 23)
- URL inicial: `https://tender-deeppink-salamander-56.hostingersite.com/`

## Compilar APK
Cada push a `main` que modifique `android-app/` ejecuta `.github/workflows/build-guest-apk.yml`. También puede iniciarse manualmente desde GitHub → Actions → Build guest Android APK → Run workflow. Al terminar, descarga el archivo `app-debug.apk` desde Artifacts.

Este primer corte es un contenedor Android conectado a la web publicada. Requiere internet y la web/API deben estar disponibles. No es todavía una app offline ni incluye notificaciones push, inicio de sesión de huésped o seguimiento de reservaciones personales.

## Siguiente etapa
Probar el APK en Android, validar formularios y enlaces, y después evolucionar a pantallas móviles nativas y funciones de cuenta/folio si se confirma el flujo de autenticación de huéspedes en la API.
