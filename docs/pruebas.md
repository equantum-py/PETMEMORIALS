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
