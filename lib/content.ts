export const species = { perro: "Perro", gato: "Gato", otra: "Otra mascota", conejo: "Conejo", ave: "Ave", hamster: "Hámster" };
export const photos = {
  hero: "/photos/hero.webp",
  luna: "/photos/luna.webp",
  milo: "/photos/milo.webp",
  pepa: "/photos/pepa.webp",
};
export const examples = [
  { slug: "luna", name: "Luna", species: "perro", born: "2012-07-19", died: "2025-06-12", title: "Donde había sol, estaba Luna", dedication: "Gracias por enseñarnos a disfrutar las cosas simples.", story: "Luna tenía su lugar favorito junto a la ventana. Cuando la luz se movía, ella se movía también. Supo acompañarnos en los días largos y convertir cualquier vuelta a casa en una fiesta.", favorite: "Sus carreras por el jardín, siempre con una ramita en la boca.", photo: photos.luna },
  { slug: "milo", name: "Milo", species: "gato", born: "2014-04-03", died: "2025-04-16", title: "La calma de las tardes", dedication: "Todavía buscamos tu silueta en el sillón.", story: "Milo llegó una tarde de lluvia. Desde entonces, nuestras tardes conocieron el sonido de su ronroneo, su curiosidad por las cajas y sus siestas en los libros que queríamos leer.", favorite: "Cuando se instalaba sobre el libro apenas lo abríamos.", photo: photos.milo },
  { slug: "pepa", name: "Pepa", species: "otra", born: "2018-02-10", died: "2025-02-20", title: "Una alegría pequeña y enorme", dedication: "Lo chiquito también puede dejarnos recuerdos gigantes.", story: "Pepa asomaba las orejas cuando escuchaba que alguien abría la puerta. Tenía una debilidad por el perejil fresco y le encantaba esconderse detrás de una manta.", favorite: "El saltito que daba cuando sacábamos el perejil.", photo: photos.pepa },
] as const;
export const faq = [
  ["¿Cómo creo un memorial?", "Creá una cuenta y completá los cuatro pasos. Podés guardar el homenaje como borrador y volver a él cuando quieras."],
  ["¿Quién puede ver el homenaje?", "Podés publicarlo en la galería, compartirlo solo por enlace o dejarlo privado. El acceso privado está reservado a tu cuenta y a la administración autorizada."],
  ["¿Cuántas fotos puedo agregar?", "El límite depende del plan. La opción Free incluye una fotografía y las opciones Premium permiten agregar más. Los videos todavía no están disponibles."],
  ["¿Cómo funcionan los mensajes?", "Podés habilitarlos en cada homenaje. Los mensajes aparecen después de tu aprobación."],
  ["¿Puedo modificar o eliminar un memorial?", "Sí. Desde tu panel podés editar los recuerdos, cambiar la visibilidad, archivar o eliminar el memorial."],
  ["¿Cómo se activan los planes?", "La selección de planes es de prueba y no genera cargos."],
  ["¿Cuánto tiempo permanece publicado?", "Los homenajes nuevos se conservan mientras estén disponibles los datos del navegador o de la instalación local donde se crearon."],
];
