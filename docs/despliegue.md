# Despliegue

La demo local requiere una sola instancia Node con acceso persistente y privado al directorio de datos. Configurá `APP_URL` y `DEMO_DATA_DIR` si la ejecutás en una máquina de prueba con volumen persistente. Respaldá el directorio completo con el servicio detenido e incluí fotos y SQLite. Protegé el buzón local porque contiene enlaces de cuenta.

El proyecto de Vercel ejecuta el modo navegador mediante el comando de build versionado en `vercel.json`. También se selecciona si Vercel suministra `VERCEL=1`. Las extensiones de rutas seleccionan el modo durante la compilación. El modo navegador no incluye conexiones a SQLite, almacenamiento de servidor, correo, Supabase ni pagos reales. Los datos y las fotos son propios de ese navegador y dominio.

La incidencia original se confirmó en Runtime Logs: `ENOENT: no such file or directory, mkdir '/var/task/data'`, digest `487735098`. Inicio usaba `db()` al consultar los homenajes y planes, lo que intentaba crear el directorio antes de abrir SQLite. Se observó HTTP 500 en Inicio, Planes, el memorial de Luna y el sitemap. Galería también consultaba SQLite y podía emitir el encabezado HTTP 200 antes de renderizar su contenido. Los formularios de cuentas y las rutas protegidas dependían de SQLite para operaciones y sesiones.

Referencias oficiales:
- https://vercel.com/docs/plans/hobby
- https://supabase.com/docs/guides/auth/server-side/nextjs
