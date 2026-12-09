# Despliegue

La demo local requiere una sola instancia Node con acceso persistente y privado al directorio de datos. Configurá `APP_URL` y `DEMO_DATA_DIR` si la ejecutás en una máquina de prueba con volumen persistente. Respaldá el directorio completo con el servicio detenido e incluí fotos y SQLite. Protegé el buzón local porque contiene enlaces de cuenta.

Para un Preview en Vercel, vincular únicamente este repositorio a un proyecto compatible con el uso previsto. Completar e integrar Supabase Auth SSR, migraciones y Storage antes de habilitar flujos persistentes en funciones. Configurar las URLs de retorno de Auth, correo transaccional, secretos exclusivos y HTTPS. Una sesión de demo local es suficiente para el recorrido sin habilitar un despliegue.

Referencias oficiales:
- https://vercel.com/docs/plans/hobby
- https://supabase.com/docs/guides/auth/server-side/nextjs
