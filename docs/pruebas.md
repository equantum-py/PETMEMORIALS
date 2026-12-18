# Pruebas

## Ejecutadas

- `npm run build` y `npm run typecheck` finalizaron correctamente.
- La prueba de Chromium abrió cinco rutas públicas en 360, 390, 430, 768, 1280 y 1440 px. No detectó desplazamiento horizontal.
- axe ejecutó comprobaciones automatizadas WCAG A y AA en Inicio, Galería, Memorial individual y Registro sin infracciones detectadas.
- El recorrido partió de una base SQLite vacía y visitó Inicio, fotos de ejemplo y búsqueda. Registró una cuenta ficticia, confirmó el correo en el buzón local, inició sesión, cambió de plan sin cobro, guardó y retomó un borrador, cargó una foto, publicó y copió el enlace.
- Un visitante dejó un mensaje que permaneció oculto hasta la aprobación. Se comprobó la publicación en modo no listado, público y privado, el límite de fotos Free y la exclusión del sitemap.
- Un visitante recibió 404 al abrir un memorial privado y su foto. Un propietario normal no pudo entrar a Administración. El administrador pudo abrir Administración, consultar el memorial privado y su foto; el editor del propietario denegó el acceso. Se restableció la contraseña mediante el buzón local.
- Las sesiones verificadas no registraron errores de ejecución de página.

Se corrigieron dos incidencias encontradas en Chromium: filas SQLite con prototipo nulo al pasar datos al asistente y publicación al cambiar de paso. Se volvió a ejecutar el recorrido completo.

## Repetir

Instalá Chromium de Playwright con `npx playwright-core install chromium` o indicá un ejecutable con `CHROMIUM_EXECUTABLE`. Ejecutá el servidor sobre un directorio de prueba nuevo. En ambas terminales usá los mismos valores de `APP_URL`, `DEMO_DATA_DIR` y `DEMO_ADMIN_PASSWORD`. Ejecutá `npm run test:demo` en la segunda terminal.

La prueba crea registros ficticios, cambia planes de prueba y deposita enlaces en el buzón del entorno aislado. Las métricas Lighthouse, revisión manual completa de WCAG, respaldo y restauración, migración Supabase, SMTP y Preview de Vercel quedan pendientes.

## Validación V7 (18/12/2026)

- Build de demo navegador y TypeScript: correctos.
- `tests/layout.mjs`: portada y mural sin desbordamiento en 360, 390, 430, 768, 1024, 1280, 1440 y 1920 px; imágenes cargadas, filas alineadas, navegación móvil y FAQ.
- `tests/browser-demo.mjs`: 12 rutas en seis resoluciones; búsqueda, carga incremental, huellas, registro, planes, borrador, fotografía IndexedDB, publicación y edición, permisos de visibilidad, mensajes, moderación, administración y aislamiento entre navegadores.
- Comprobación automatizada WCAG A/AA (axe) sin incidencias en portada, exploración, memorial, planes, registro y contacto a 390 y 1440 px. No reemplaza una auditoría manual completa.

Los selectores y cantidades de las pruebas se actualizaron al comportamiento preexistente del mural (8 inicialmente, dedicatorias entre comillas y etiquetas de huellas).
