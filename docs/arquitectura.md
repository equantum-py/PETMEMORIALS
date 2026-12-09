# Arquitectura

Next.js App Router renderiza el sitio público, las pantallas de cuenta y los paneles. React Hook Form controla el asistente y Zod valida los datos del lado del servidor. Tailwind configura el procesamiento de CSS y los estilos propios definen la identidad. Las fuentes son locales y los iconos usan Lucide.

- `app/` contiene páginas, componentes, metadatos y el endpoint de fotos.
- `lib/actions.ts` contiene las operaciones del servidor. El navegador llama a esas acciones y solo recibe resultados de la operación.
- `lib/db.ts` abre la base SQLite local, inicializa el esquema y carga datos ficticios de forma idempotente.
- `lib/session.ts` gestiona sesiones y comprueba el estado de la cuenta.
- `supabase/migrations/` contiene el esquema PostgreSQL inicial y la base para proteger recursos en el futuro.

Publicación guarda los datos y las referencias a fotos bajo una transacción. El slug incluye un UUID y permanece estable cuando cambia el nombre. Los archivos se transforman con Sharp y se sirven mediante un endpoint que verifica el acceso actual al memorial.
