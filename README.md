# PETMEMORIALS V1

Memoriales digitales para mascotas. Demo funcional de eQuantum Consulting, Paraguay.

## Demo en Vercel

El build de Vercel selecciona automáticamente el modo navegador. Los datos iniciales vienen de JSON, los cambios se guardan en LocalStorage y las fotos en IndexedDB. Registro, roles, planes y pagos son simulados. Los homenajes creados en la demo solo aparecen en el navegador y dominio donde se guardaron.

Para probar ese mismo modo localmente:

```bash
npm ci
PETMEMORIALS_MODE=browser npm run dev
```

Entrá como administrador de prueba desde Iniciar sesión. Usá únicamente información ficticia.

## Ejecutar con SQLite

Requiere Node.js 24 o superior con `node:sqlite` y npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Abrí http://localhost:3000. Se cargan automáticamente tres homenajes ficticios. Usá únicamente datos de prueba.

Para probar registro y recuperación, abrí el enlace escrito en el archivo del buzón local `data/mail/`. La demo guarda correo y enlaces en el servidor local para evitar depender de SMTP. Para probar administración, configurá `DEMO_ADMIN_PASSWORD` con 12 o más caracteres antes del primer acceso e iniciá sesión como `admin@example.test`. La contraseña de una cuenta ya creada se cambia desde Mi cuenta.

```bash
npm run build
npm start
npm run typecheck
```

## Alcance

Inicio, galería, planes, cuentas de prueba, creación y borradores, galería de fotos, enlaces, privacidad por memorial, mensajes moderados, denuncias, panel del propietario, panel administrativo y operaciones de plan simuladas.

SQLite, imágenes privadas en disco y buzón local permiten ejecutar el circuito en una sola máquina. La migración inicial para Supabase está en `supabase/migrations/`. El modo navegador funciona sin ella.

- [Arquitectura](docs/arquitectura.md)
- [Decisiones](docs/decisiones.md)
- [Base de datos](docs/base-de-datos.md)
- [Seguridad](docs/seguridad.md)
- [Despliegue](docs/despliegue.md)
- [Costos](docs/costos.md)
- [Pruebas](docs/pruebas.md)
