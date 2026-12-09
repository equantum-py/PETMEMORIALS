# Seguridad de la demo

Las sesiones usan tokens aleatorios, hashes en SQLite y cookies HttpOnly y SameSite=Lax. Las contraseñas se derivan mediante scrypt con sal. Los enlaces de cuenta vencen en una hora y se consumen mediante formulario. Las acciones de Next.js comprueban el origen y las operaciones del propietario verifican su identidad en el servidor.

Los memoriales privados y archivos asociados requieren autorización. Los no listados se excluyen de la galería y el sitemap. Los mensajes se muestran después de la aprobación, sin correo. El límite de frecuencia local y el campo trampa ayudan a contener spam durante una demo. Al habilitar acceso público se necesita control de tráfico distribuido y una capa antiautomatización acorde con el entorno.

Sharp verifica el formato, limita dimensiones y convierte a WebP sin metadatos. Los archivos perdidos por una interrupción entre escritura y transacción pueden quedar huérfanos. Para limpieza y respaldo, detener la instancia, conservar copia del directorio de datos y cotejar los objetos con las referencias de la base antes de eliminar.
