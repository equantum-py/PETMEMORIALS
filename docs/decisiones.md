# Decisiones de la demo

Se usaron ambos adjuntos. Se adoptó el titular en español de la instrucción ejecutiva y se mantuvieron el flujo y la dirección visual de la guía funcional. Los límites iniciales de fotos son 1, 8 y 20. La visibilidad inicial de un borrador es privada.

La demo utiliza SQLite, fotos en disco y correo en buzón local porque puede ejecutarse sin credenciales externas. El esquema inicial PostgreSQL está versionado. La aplicación aún requiere conectores de Supabase Auth SSR, acceso a datos y Storage para operar en un entorno serverless.

Las fotografías de ejemplo provienen de Unsplash y las historias son ficticias. Los videos, QR, álbumes organizados por fecha, personalización avanzada, encendido de luces y video homenaje quedan fuera del recorrido actual. La integración de GA4 queda pendiente hasta contar con una propiedad y una definición de consentimiento. Se aplica un límite de frecuencia local; Turnstile queda pendiente para un entorno público.

## Fotografías de ejemplo

Se distribuyen como WebP optimizados dentro del repositorio bajo la licencia de Unsplash. Fuentes: [Portada](https://images.unsplash.com/photo-1558788353-f76d92427f16), [Luna](https://images.unsplash.com/photo-1633722715463-d30f4f325e24), [Milo](https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba) y [Pepa](https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308). [Licencia](https://unsplash.com/license).

## Mural de recuerdos

Los dieciséis retratos nuevos de `public/photos/mural/` se generaron para esta aplicación y se optimizaron en WebP. Los nombres, autores e historias asociados son ficticios. Los tres retratos anteriores conservan sus fuentes de Unsplash. La interfaz identifica los homenajes ficticios en la tarjeta y en el memorial.

El mural muestra doce publicaciones y permite cargar las restantes. La reacción se guarda por navegador, sin un total agregado. Los datos guardados con la versión anterior incorporan las nuevas muestras sin sustituir memoriales, sesiones ni fotografías existentes.

## Sistema visual V3

Los colores, radios, tamaños de control, escalas tipográficas y espacios compartidos se definen en `app/design.css`. `app/styles.css` utiliza estas variables en las vistas públicas y en los componentes de los flujos. El sistema de composición usa un máximo de 1280 px y una cuadrícula de doce columnas. El mural usa filas de CSS Grid de dos, tres o cuatro tarjetas según el ancho. La dedicatoria completa se conserva en el memorial.

La foto editorial de portada se generó para esta aplicación. Se conserva en WebP y se encuadra en un marco rectangular.

Con la aplicación iniciada, `node tests/layout.mjs` verifica geometría, imágenes, navegación móvil, acordeón y accesibilidad de la portada. `LAYOUT_CAPTURES` permite guardar capturas completas para las ocho resoluciones.
