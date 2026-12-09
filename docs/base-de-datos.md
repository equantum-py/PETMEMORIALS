# Base de datos

SQLite crea `plans`, `accounts`, `sessions`, `mail_tokens`, `memorials`, `messages`, `reports`, `transactions`, `audit`, `limits` y `seeds`. Los borradores son filas con estado `draft`. Las referencias a fotos permanecen en la fila del memorial y los archivos transformados quedan en `data/media/<id>/`. Los mensajes y denuncias tienen claves foráneas con eliminación en cascada.

`supabase/migrations/20261209000100_foundation.sql` es el esquema PostgreSQL inicial para un proyecto Supabase dedicado. Habilita RLS, define privilegios mínimos y crea un bucket privado. Antes de usarlo con la app, implementar las políticas y operaciones de servidor para cada permiso, verificar la migración aislada y probar roles y el acceso al bucket.
