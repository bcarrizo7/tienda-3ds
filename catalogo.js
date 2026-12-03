/* ==========================================================================
   3DS · CATÁLOGO Y PRECIOS
   --------------------------------------------------------------------------
   Este es el ÚNICO archivo que necesitas tocar para cambiar precios,
   productos, colores, plazos o el número de WhatsApp.

   REGLAS SIMPLES
   - Precios en pesos chilenos, SIN puntos ni signo $.   34990  (no "34.990")
   - Textos siempre entre comillas "así".
   - Cada producto termina en  },   (con coma) salvo el último.
   - Si algo se rompe, revisa que no falte una coma o una comilla.

   OPCIONES DE PRODUCTO (lo que el cliente elige)
   Cada valor de una opción puede tener UNO de estos:
     suma:   5000    -> suma $5.000 al precio
     precio: 11990   -> reemplaza el precio base por este
     x:      4.5     -> multiplica el precio (útil para packs)
     (nada)          -> no cambia el precio
   ========================================================================== */

window.TIENDA = {
  marca: "3DS",
  razonSocial: "3Dimension Solutions SpA",
  whatsapp: "56999917833",          // sin +, sin espacios
  email: "info@3ds.cl",
  instagram: "https://www.instagram.com/the_3dimension/",
  ciudad: "Santiago, Chile",
  plazoGeneral: "5 a 7 días hábiles", // plazo de fabricación por defecto
  envios: "Envíos a todo Chile · Retiro coordinado en Santiago",
  urlSitio: "https://tienda.3ds.cl",
};

/* Precios "desde" de las páginas de Trofeos y Empresas (por unidad) */
window.PRECIOS_SERVICIOS = {
  medalla: 4990,            // medalla personalizada, mínimo 10
  trofeoClasico: 24990,     // trofeo con logo y placa
  trofeoAutor: 69990,       // trofeo escultórico de diseño exclusivo
  corpEsencial: 6990,       // llaveros, posavasos, mín. 20
  corpSignature: 14990,     // lapiceros / maceteros con logo, mín. 20
  corpEjecutivo: 34990,     // piezas escultóricas, mapas, sets premium, mín. 10
  mascotaBusto: 29990,      // "desde" de Mascotas en 3D (lo demás se cotiza por WhatsApp)
};

/* Paletas de filamento reutilizables (nombre + color para la muestra) */
window.COLORES = {
  clasicos: [
    { txt: "Negro grafito", hex: "#18181a" },
    { txt: "Blanco hueso", hex: "#efeae0" },
    { txt: "Gris acero", hex: "#6b6e75" },
    { txt: "Azul cobalto", hex: "#1f3fd1" },
    { txt: "Rojo carmín", hex: "#c8202a" },
  ],
  silk: [
    { txt: "Oro silk", hex: "linear-gradient(135deg,#f7d774,#c98a12 55%,#ffe7a0)", suma: 3000 },
    { txt: "Cobre silk", hex: "linear-gradient(135deg,#f0a77a,#9c4a22 55%,#ffc9a6)", suma: 3000 },
    { txt: "Plata silk", hex: "linear-gradient(135deg,#f2f2f2,#8d9096 55%,#ffffff)", suma: 3000 },
  ],
};

/* Categorías (el orden aquí es el orden en la tienda) */
window.CATEGORIAS = [
  { id: "esculturas", nombre: "Esculturas", bajada: "Maceteros y lapiceros de autor" },
  { id: "trofeos", nombre: "Trofeos 3DS", bajada: "Línea PRO y Línea Raqueta: 10 deportes" },
  { id: "tapas", nombre: "Tapas de válvula", bajada: "Para tu bici: 32 diseños, $4.990 el par" },
  { id: "mapas", nombre: "Mapas en relieve", bajada: "Topografía real, impresa capa a capa" },
  { id: "tecnico", nombre: "Instrumental técnico", bajada: "Para terreno, laboratorio y aula" },
  { id: "a-pedido", nombre: "A pedido", bajada: "Trofeos, corporativo y diseño a medida" },
];

/* Opciones que comparten todas las esculturas */
const TAMANO_ESCULTURA = {
  nombre: "Tamaño",
  valores: [
    { txt: "Estándar · 11 cm" },
    { txt: "Grande · 15 cm", suma: 14000 },
  ],
};
const GRABADO = {
  nombre: "Grabado",
  valores: [
    { txt: "Sin grabado" },
    { txt: "Con nombre o frase", suma: 4990, pideTexto: true },
  ],
};

/* Línea Raqueta: el orden de PUESTO importa (Oro, Plata, Bronce, Podio) */
const PUESTO = {
  nombre: "Puesto",
  valores: [
    { txt: "Oro · 1.er lugar · 20 cm", foto: 0 },               // foto: qué foto de la galería muestra al elegirlo
    { txt: "Plata · 2.º lugar · 19,3 cm", precio: 27990, foto: 1 },
    { txt: "Bronce · 3.er lugar · 18,5 cm", precio: 25990, foto: 2 },
    { txt: "Podio completo 1.º · 2.º · 3.º", precio: 74990, foto: 3 },
  ],
};
const TORNEO = {
  nombre: "Personalización",
  valores: [
    { txt: "Estándar 3DS" },
    { txt: "Nombre del torneo y año en la base", suma: 4990, pideTexto: true },
  ],
};
const SPECS_COPA = {
  Alto: "20 cm oro · 19,3 plata · 18,5 bronce",
  Piezas: "4, con encajes calibrados (sin tornillos)",
  Material: "PLA Silk metálico + PLA negro",
  Volumen: "Precios especiales desde 10 unidades",
};

/* Línea PRO (pelota): mismos precios que la Línea Raqueta. El orden de PUESTO_PRO importa (Oro, Plata, Bronce, Podio) */
const PUESTO_PRO = {
  nombre: "Puesto",
  valores: [
    { txt: "Oro · 1.er lugar", foto: 0 },
    { txt: "Plata · 2.º lugar", precio: 27990, foto: 1 },
    { txt: "Bronce · 3.er lugar", precio: 25990, foto: 2 },
    { txt: "Podio completo 1.º · 2.º · 3.º", precio: 74990, foto: 3 },
  ],
};
const specsPro = piezas => ({
  Tamaño: "Oro el más alto; plata y bronce bajan como en un podio",
  Piezas: piezas + ", con encajes calibrados",
  Material: "PLA Silk metálico + PLA negro + pelota a color",
  Volumen: "Precios especiales desde 10 unidades",
});
const copaPro = (id, nombre, resumen, descripcion, piezas, extra = {}) => ({
  id: "copa-" + id, nombre: nombre + " · Línea PRO", categoria: "trofeos", precio: 29990,
  fotos: [1, 2, 3, 4].map(n => `copa-${id}/${n}`), resumen, descripcion,
  specs: specsPro(piezas), opciones: [PUESTO_PRO, TORNEO], ...extra,
});

window.PRODUCTOS = [
  /* --------------------------- TROFEOS 3DS --------------------------- */
  /* Línea PRO (pelota) */
  copaPro("futbol", "Copa Fútbol",
    "Pelota clásica sobre una flama de cintas metálicas que se abren a su alrededor.",
    "La pelota de fútbol, con sus pentágonos negros, flota sobre una flama de 6 cintas de PLA silk que se abren hacia arriba sin tocarla. Un anillo las amarra al centro y la base negra lleva una línea de acento metálica y el medallón con el puesto. Modelada desde cero en nuestro estudio para campeonatos, ligas, colegios y baby fútbol.",
    "4 piezas", { destacado: true, etiqueta: "Nuevo" }),
  copaPro("basquetbol", "Copa Básquetbol",
    "Balón naranjo con sus canales negros sobre la flama metálica de la Línea PRO.",
    "El balón de básquetbol, naranjo y con sus canales marcados, coronando una flama de 6 cintas de PLA silk que se abren sin tocarlo. Anillo al centro, base negra con línea de acento y medallón con el puesto. Ideal para ligas, torneos escolares y campeonatos de club.",
    "4 piezas", { etiqueta: "Nuevo" }),
  copaPro("voleibol", "Copa Vóleibol",
    "Balón de vóleibol en blanco, amarillo y azul sobre la flama metálica.",
    "Un balón de vóleibol con sus paneles en blanco, amarillo y azul sobre la flama de 6 cintas metálicas de la Línea PRO. Base negra con línea de acento y medallón con el puesto. Para torneos de playa, ligas y campeonatos escolares.",
    "4 piezas", { etiqueta: "Nuevo" }),
  copaPro("rugby", "Copa Rugby",
    "Pelota ovalada blanca apoyada en un tee de pateo metálico.",
    "La pelota de rugby, blanca y con sus costuras, descansa sobre un tee de pateo de PLA silk como si estuviera lista para el kick. Base negra amplia con línea de acento y medallón con el puesto. Una copa con carácter para clubes, seven y torneos universitarios.",
    "5 piezas", { etiqueta: "Nuevo" }),
  copaPro("americano", "Copa Fútbol Americano",
    "Balón café con cordones blancos sobre un tee de pateo metálico.",
    "El balón de fútbol americano, café y con sus cordones blancos, apoyado en un tee de pateo de PLA silk. Base negra con línea de acento y medallón con el puesto. Para ligas, flag football y torneos universitarios.",
    "5 piezas", { etiqueta: "Nuevo" }),
  copaPro("beisbol", "Copa Béisbol",
    "Bate metálico y pelota con costuras rojas sobre un home plate.",
    "Un bate de PLA silk y una pelota de béisbol con sus costuras rojas, montados sobre un home plate encima de la base negra con línea de acento y medallón con el puesto. Para ligas de béisbol y sóftbol, academias y torneos de club.",
    "5 piezas", { etiqueta: "Nuevo" }),
  copaPro("pingpong", "Copa Ping Pong",
    "Dos paletas cruzadas, roja y negra, con la pelota en lo alto.",
    "Dos paletas de tenis de mesa cruzadas, una roja y una negra con mango de madera, sostienen la pelota en lo alto sobre un zócalo metálico. Base negra con línea de acento y medallón con el puesto. Para clubes, colegios y torneos de empresa.",
    "6 piezas", { etiqueta: "Nuevo" }),
  {
    id: "stl-linea-pro",
    nombre: "Archivos STL · Línea PRO",
    categoria: "trofeos",
    precio: 12990,
    etiqueta: "Archivo digital",
    digital: true,
    fotos: ["stl-pro/1", "stl-pro/2", "stl-pro/3", "stl-pro/4"],
    resumen: "Los archivos de producción de la Línea PRO: 7 deportes, oro, plata y bronce.",
    descripcion:
      "Imprime la Línea PRO en tu propia impresora. Son los archivos de producción de 3DS, pensados para camas de 256 mm (Bambu Lab A1 y similares): holguras de 0,2 mm por lado, piezas orientadas para imprimir sin soportes y una guía de capa, colores y montaje. Fútbol, básquetbol y vóleibol vienen en versión multicolor (4 piezas) y 1 color (3 piezas); rugby, fútbol americano y béisbol en 5 piezas; ping pong en 6. Entrega digital por correo o WhatsApp.",
    specs: { Formato: "STL en mm · Orca, Bambu, Prusa, Cura", Incluye: "Oro, plata y bronce + guía de impresión", Cama: "Desde 256 mm (Bambu Lab A1)", Entrega: "Digital, el mismo día hábil" },
    opciones: [
      { nombre: "Deporte", valores: [{ txt: "Fútbol" }, { txt: "Básquetbol" }, { txt: "Vóleibol" }, { txt: "Rugby" }, { txt: "Fútbol americano" }, { txt: "Béisbol" }, { txt: "Ping pong" }] },
      { nombre: "Licencia", valores: [{ txt: "Personal · uso no comercial" }, { txt: "Comercial · clubes, ligas y talleres", suma: 37000 }] },
    ],
  },
  /* Línea Raqueta */
  {
    id: "copa-padel",
    nombre: "Copa Pádel · Línea Raqueta",
    categoria: "trofeos",
    precio: 29990,
    destacado: true,
    etiqueta: "Diseño 3DS",
    fotos: ["copa-padel/1", "copa-padel/2", "copa-padel/3", "copa-padel/4"],
    resumen: "Pala calada en negro entre dos alas metálicas, tallo torcido y medallón con el puesto.",
    descripcion:
      "Diseñada y modelada desde cero en nuestro estudio: la pala de pádel, perforada como la real, se encaja entre dos alas de PLA silk que se abren hacia arriba. El tallo gira 140° con 8 estrías y el medallón lleva el puesto en relieve. Se imprime en 4 piezas que calzan sin tornillos y se arma con el medallón siempre al frente. Pensada para torneos de club, americanos y ligas.",
    specs: SPECS_COPA,
    opciones: [PUESTO, TORNEO],
  },
  {
    id: "copa-tenis",
    nombre: "Copa Tenis · Línea Raqueta",
    categoria: "trofeos",
    precio: 29990,
    destacado: true,
    fotos: ["copa-tenis/1", "copa-tenis/2", "copa-tenis/3", "copa-tenis/4"],
    resumen: "Raqueta con encordado calado, garganta abierta en V y medallón con el puesto.",
    descripcion:
      "La raqueta de tenis se imprime con su encordado calado y garganta abierta en V, y queda enmarcada por las alas metálicas de la copa. Tallo torcido de 8 estrías, medallón con el puesto y base negra con espiga en D. Un trofeo con identidad propia para clubes, academias y circuitos.",
    specs: SPECS_COPA,
    opciones: [PUESTO, TORNEO],
  },
  {
    id: "copa-squash",
    nombre: "Copa Squash · Línea Raqueta",
    categoria: "trofeos",
    precio: 29990,
    fotos: ["copa-squash/1", "copa-squash/2", "copa-squash/3", "copa-squash/4"],
    resumen: "Raqueta de squash en gota con encordado calado. Oro, plata o bronce.",
    descripcion:
      "La cabeza en forma de gota de la raqueta de squash, con encordado calado, entre dos alas de PLA silk. Misma arquitectura de la Línea Raqueta: tallo torcido, medallón con el puesto y base negra. Ideal para ligas, rankings y campeonatos interclubes.",
    specs: SPECS_COPA,
    opciones: [PUESTO, TORNEO],
  },
  {
    id: "stl-linea-raqueta",
    nombre: "Archivos STL · Línea Raqueta",
    categoria: "trofeos",
    precio: 12990,
    etiqueta: "Archivo digital",
    digital: true, // ficha con textos de entrega digital (sin fabricación ni envío)
    fotos: ["stl-raqueta/1", "stl-raqueta/2", "stl-raqueta/3", "stl-raqueta/4"],
    resumen: "Los mismos archivos que imprimimos en el taller. Oro, plata y bronce, en 1 color o multicolor.",
    descripcion:
      "Imprime la Línea Raqueta en tu propia impresora. Son los archivos de producción de 3DS, probados en impresora real: holguras de 0,2 mm calibradas para boquilla 0,4, piezas orientadas para imprimir sin soportes y una guía con capa recomendada, cambios de color y montaje. Cada deporte incluye los 3 puestos en versión 1 color (3 piezas) y multicolor (4 piezas). Entrega digital por correo o WhatsApp.",
    specs: { Formato: "STL en mm · Orca, Bambu, Prusa, Cura", Incluye: "21 archivos por deporte + guía", Versiones: "1 color (3 piezas) y multicolor (4 piezas)", Entrega: "Digital, el mismo día hábil" },
    opciones: [
      { nombre: "Deporte", valores: [{ txt: "Pádel" }, { txt: "Tenis" }, { txt: "Squash" }, { txt: "Colección completa · 3 deportes", precio: 29990 }] },
      { nombre: "Licencia", valores: [{ txt: "Personal · uso no comercial" }, { txt: "Comercial · clubes, ligas y talleres", suma: 37000, sumaSi: { opcion: 0, valor: 3, suma: 70000 } }] }, // licencia: 1 deporte $49.990 · colección $99.990
    ],
  },

  /* ---------------------------- ESCULTURAS ---------------------------- */
  {
    id: "pug-negro",
    nombre: "Pug Negro",
    categoria: "esculturas",
    precio: 32990,
    destacado: true,
    etiqueta: "Más vendido",
    fotos: ["pug-negro/1", "pug-negro/2", "pug-negro/3"],
    resumen: "Busto escultórico con ojos azul cobalto pintados a mano. Macetero o lapicero.",
    descripcion:
      "Un pug de mirada honesta, modelado con cada pliegue y arruga. Impreso en una sola pieza con capas de 0,12 mm y terminado a mano: los ojos se pintan individualmente. Funciona como macetero para suculentas o como lapicero de escritorio, y aguanta el uso diario sin perder su forma.",
    specs: { Material: "PLA premium mate", Capa: "0,12 mm", Acabado: "Ojos pintados a mano", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "golden-retriever",
    nombre: "Golden Retriever",
    categoria: "esculturas",
    precio: 36990,
    destacado: true,
    etiqueta: "Silk oro",
    fotos: ["golden-retriever/1", "golden-retriever/2", "golden-retriever/3"],
    resumen: "Filamento silk de brillo metálico. El golden, literalmente dorado.",
    descripcion:
      "Impreso en PLA silk de reflejo metálico, el pelaje del golden captura la luz como si fuera bronce pulido. Nariz y ojos en negro profundo con multimaterial. Una pieza que se roba cualquier escritorio o repisa.",
    specs: { Material: "PLA silk oro", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "gato-esfinge",
    nombre: "Gato Esfinge",
    categoria: "esculturas",
    precio: 34990,
    destacado: true,
    fotos: ["gato-esfinge/1", "gato-esfinge/2", "gato-esfinge/3"],
    resumen: "Cada arruga de la piel, impresa. Ojos ámbar de mirada imperial.",
    descripcion:
      "El sphynx es pura textura: arrugas, pómulos, orejas enormes. Lo modelamos para que cada pliegue se lea con luz rasante y lo imprimimos en tono piel con ojos ámbar. Una escultura con carácter que además guarda tus lápices o una pequeña planta.",
    specs: { Material: "PLA premium tono piel", Capa: "0,12 mm", Acabado: "Ojos multicolor", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "gato-dorado",
    nombre: "Gato Dorado",
    categoria: "esculturas",
    precio: 36990,
    fotos: ["gato-dorado/1", "gato-dorado/2", "gato-dorado/3"],
    resumen: "Pelaje esculpido en silk naranjo-oro. Ojos grandes, cero vergüenza.",
    descripcion:
      "Un gato atigrado de pelaje profundo, impreso en silk de reflejo metálico que resalta cada mechón. Ojos blanco y negro en multimaterial. Ideal como regalo para quien tiene (o es) un gato naranjo.",
    specs: { Material: "PLA silk oro", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "gato-persa",
    nombre: "Gato Persa",
    categoria: "esculturas",
    precio: 32990,
    fotos: ["gato-persa/1", "gato-persa/2", "gato-persa/3"],
    resumen: "Blanco hueso, ojos azul profundo y nariz rosada. Elegancia pura.",
    descripcion:
      "Cara chata, mejillas redondas y esa expresión de juicio permanente. Impreso en blanco hueso con ojos azules y nariz rosa en multimaterial. Combina con cualquier ambiente nórdico o minimalista.",
    specs: { Material: "PLA premium", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "bulldog-frances",
    nombre: "Bulldog Francés",
    categoria: "esculturas",
    precio: 32990,
    fotos: ["bulldog-frances/1", "bulldog-frances/2", "bulldog-frances/3"],
    resumen: "Gris azulado con ojos amarillo neón. El frenchie más serio de Chile.",
    descripcion:
      "Orejas de murciélago, papada generosa y una mirada amarilla que no pasa desapercibida. Impreso en gris azulado mate con detalles multimaterial.",
    specs: { Material: "PLA premium mate", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "chihuahua-blanco",
    nombre: "Chihuahua Blanco",
    categoria: "esculturas",
    precio: 32990,
    fotos: ["chihuahua-blanco/1", "chihuahua-blanco/2", "chihuahua-blanco/3", "chihuahua-blanco/4"],
    resumen: "Orejas en alerta y ojos de botón. Pequeño gran personaje.",
    descripcion:
      "Un chihuahua con toda su actitud: orejas erguidas, ojos brillantes y hocico afilado. Blanco hueso con detalles en negro.",
    specs: { Material: "PLA premium", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "pug-blanco",
    nombre: "Pug Blanco",
    categoria: "esculturas",
    precio: 32990,
    fotos: ["pug-blanco/1", "pug-blanco/2", "pug-blanco/3", "pug-blanco/4"],
    resumen: "Con la lengua afuera. El pug que te alegra el escritorio.",
    descripcion:
      "La versión feliz del pug: lengua rosada afuera, ojos verde oscuro y blanco crema. Una pieza que saca sonrisas en la oficina.",
    specs: { Material: "PLA premium", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "quiltro-negro",
    nombre: "Quiltro Negro",
    categoria: "esculturas",
    precio: 32990,
    etiqueta: "Hecho en Chile",
    fotos: ["quiltro-negro/1", "quiltro-negro/2", "quiltro-negro/3"],
    resumen: "Homenaje al perro más chileno de todos. Negro satinado, ojos ámbar.",
    descripcion:
      "Nuestro homenaje al quiltro: el compañero de cada esquina de Chile. Hocico largo, orejas medio caídas y mirada noble en ojos ámbar. Negro satinado.",
    specs: { Material: "PLA premium satinado", Capa: "0,12 mm", Acabado: "Multimaterial", Uso: "Macetero · lapicero" },
    opciones: [TAMANO_ESCULTURA, GRABADO],
  },
  {
    id: "chuncho-azul",
    nombre: "Chuncho Azul",
    categoria: "esculturas",
    precio: 29990,
    fotos: ["chuncho-azul/1", "chuncho-azul/2", "chuncho-azul/3"],
    resumen: "El búho del sur de Chile, en azul cobalto intenso.",
    descripcion:
      "El chuncho, guardián nocturno del bosque chileno, reinterpretado como macetero escultórico. Plumaje en relieve y un azul cobalto que vibra con luz natural. También disponible en tus colores.",
    specs: { Material: "PLA premium", Capa: "0,16 mm", Acabado: "Monocolor", Uso: "Macetero · lapicero" },
    opciones: [
      { nombre: "Color", tipo: "color", valores: [{ txt: "Azul cobalto", hex: "#1f3fd1" }, ...COLORES.clasicos.filter(c => c.txt !== "Azul cobalto"), ...COLORES.silk] },
      TAMANO_ESCULTURA,
      GRABADO,
    ],
  },
  {
    id: "tortuga",
    nombre: "Tortuga Low-Poly",
    categoria: "esculturas",
    precio: 27990,
    fotos: ["tortuga/1", "tortuga/2", "tortuga/3"],
    resumen: "Macetero facetado para suculentas. Geometría limpia, blanco hueso.",
    descripcion:
      "Una tortuga de geometría facetada que carga tu suculenta en el caparazón. Diseño low-poly de líneas limpias, perfecto para repisas y escritorios minimalistas.",
    specs: { Material: "PLA premium", Capa: "0,16 mm", Acabado: "Monocolor", Uso: "Macetero" },
    opciones: [
      { nombre: "Color", tipo: "color", valores: [{ txt: "Blanco hueso", hex: "#efeae0" }, ...COLORES.clasicos.filter(c => c.txt !== "Blanco hueso"), ...COLORES.silk] },
      TAMANO_ESCULTURA,
    ],
  },

  /* ------------------------------ MAPAS ------------------------------ */
  {
    id: "mapa-santiago-oriente",
    nombre: "Mapa en Relieve · Santiago Oriente",
    categoria: "mapas",
    precio: 69990,
    destacado: true,
    etiqueta: "Topografía real",
    fotos: ["mapa-chile/1", "mapa-chile/3", "mapa-chile/2"],
    resumen: "Las Condes, Vitacura, Providencia y La Reina con la cordillera en relieve real.",
    descripcion:
      "Construido a partir de modelos de elevación reales: la precordillera sube de verdad. Cada comuna es una pieza independiente que encaja con las demás, con su nombre en relieve. Una pieza de conversación para oficinas de arquitectura, inmobiliarias, municipalidades o para el living.",
    specs: { Material: "PLA multicolor", Fuente: "Modelo de elevación digital", Piezas: "4 comunas encajables", Escala: "Vertical exagerada para lectura" },
    opciones: [
      { nombre: "Formato", valores: [{ txt: "Piezas sueltas" }, { txt: "Montado en base de madera", suma: 25000 }] },
    ],
  },
  {
    id: "mapa-provincia-santiago",
    nombre: "Mapa Comunal · Provincia de Santiago",
    categoria: "mapas",
    precio: 129990,
    etiqueta: "Educativo",
    fotos: ["mapa-santiago/1"],
    resumen: "Las 32 comunas en relieve y a color. Material educativo de colección.",
    descripcion:
      "Todas las comunas de la Provincia de Santiago, cada una en su color y con el relieve del valle y la cordillera. Pensado para colegios, museos, oficinas públicas y amantes de la geografía. ¿Necesitas otra región o tu comuna? Lo fabricamos a pedido.",
    specs: { Material: "PLA multicolor", Fuente: "Modelo de elevación digital", Comunas: "32", Uso: "Educativo · decorativo" },
    opciones: [
      { nombre: "Formato", valores: [{ txt: "Pieza única" }, { txt: "Montado en base de madera", suma: 35000 }] },
    ],
  },

  /* ---------------------------- TÉCNICO ---------------------------- */
  {
    id: "escala-arqueologica",
    nombre: "Escala Arqueológica 10 cm",
    categoria: "tecnico",
    precio: 8990,
    destacado: true,
    etiqueta: "Para terreno",
    fotos: ["escala-petg/1", "escala-pla/1", "escala-petg/2", "escala-pla/3", "escala-petg/3", "escala-pla/2"],
    resumen: "Escala fotográfica bicolor de 10 cm para registro de hallazgos.",
    descripcion:
      "Escala de referencia de 10 cm con módulos de 1 cm en alto contraste, diseñada para fotografía de registro arqueológico y paleontológico. El color va incrustado en la pieza (no es pintura): no se borra con el uso en terreno. PETG para condiciones exigentes, PLA para laboratorio y aula. Precios por volumen para equipos e instituciones.",
    specs: { Largo: "10 cm", Módulos: "1 cm", Color: "Incrustado multimaterial", Uso: "Arqueología · fotografía técnica" },
    opciones: [
      { nombre: "Material", valores: [{ txt: "PLA · laboratorio" }, { txt: "PETG · terreno", precio: 11990 }] },
      { nombre: "Cantidad", valores: [{ txt: "Unidad" }, { txt: "Pack 5 (−10%)", x: 4.5 }, { txt: "Pack 10 (−15%)", x: 8.5 }] },
    ],
  },

  /* ---------------------------- A PEDIDO ---------------------------- */
  {
    id: "mascota-3d",
    nombre: "Tu mascota en 3D",
    categoria: "a-pedido",
    cotizar: true,
    precio: 29990,           // se muestra como "desde" (mismo valor que mascotaBusto)
    destacado: true,
    arte: "mascota",
    enlace: "mascotas-en-3d/",
    resumen: "La esculpimos desde tus fotos. Un regalo único o un recuerdo para siempre.",
    descripcion: "Busto o figura de tu perro, gato o cualquier mascota, modelada a partir de fotos e impresa en 3D en Santiago.",
  },
  {
    id: "trofeos",
    nombre: "Trofeos Personalizados",
    categoria: "a-pedido",
    cotizar: true,
    precio: 24990,           // se muestra como "desde"
    unidad: "c/u",
    destacado: true,
    arte: "trofeo",
    enlace: "trofeos-personalizados/",
    resumen: "Para torneos, ligas, eSports y premiaciones. Diseño único con tu logo.",
    descripcion: "Diseñamos el trofeo desde cero para tu torneo: forma, logo, nombres y colores.",
  },
  {
    id: "corporativo",
    nombre: "Regalos Corporativos",
    categoria: "a-pedido",
    cotizar: true,
    precio: 6990,
    unidad: "c/u",
    destacado: true,
    arte: "corporativo",
    enlace: "regalos-corporativos/",
    resumen: "Piezas con tu marca para clientes, equipos y eventos. Desde 20 unidades.",
    descripcion: "Regalos que la gente sí guarda: tu logo en objetos de diseño que viven en el escritorio.",
  },
  {
    id: "llaveros-nfc",
    nombre: "Llaveros NFC",
    categoria: "a-pedido",
    cotizar: true,
    precio: 9990,
    unidad: "c/u",
    arte: "nfc",
    resumen: "Acerca el llavero al celular y abre tu Instagram, web o tarjeta digital.",
    descripcion: "Llaveros con chip NFC programado: comparte tus redes o tu tarjeta de contacto con un toque.",
  },
  {
    id: "diseno-medida",
    nombre: "Diseño & Modelado 3D",
    categoria: "a-pedido",
    cotizar: true,
    precio: null, // sin precio fijo: en la tienda aparece "A cotizar"
    unidad: "proyecto",
    arte: "diseno",
    resumen: "Tienes la idea, nosotros el modelo. Te entregamos el render, la pieza impresa o el archivo STL.",
    descripcion: "Modelado 3D profesional desde un boceto, una foto o una pieza rota. Trofeos, mascotas, logos, prototipos y repuestos.",
  },
];

/* ---------- Tapas de válvula (bici): se venden por PAR, una por rueda ----------
   Fotos: herramientas/render_tapas.py (Blender) + herramientas/tapas_valvula.py (WebP).
   Cada diseño es una foto de la galería (foto: N) y una miniatura del selector (mini). */
const VALVULA = {
  nombre: "Válvula",
  valores: [
    { txt: "Schrader · la de auto (urbana, MTB)" },
    { txt: "Presta · la fina (ruta, gravel)" },
  ],
};
const SPECS_TAPAS = { Contenido: "2 tapas (un par)", Material: "PETG multicolor", Medida: "11 a 15 mm de ancho", Rosca: "Schrader o Presta, a mano" };
function tapas(id, grupo, nombre, resumen, descripcion, disenos, extra) {
  return Object.assign({
    id, nombre: `Tapas de válvula · ${nombre}`, categoria: "tapas", precio: 4990, unidad: "el par", etiqueta: "Nuevo",
    fotos: [`tapas-valvula/portada-${grupo}`, ...disenos.map(([s]) => `tapas-valvula/${s}`)],
    resumen, descripcion: descripcion + " Se venden por par: una tapa para cada rueda. ¿Quieres dos diseños distintos? Agrega cada par al pedido o escríbenos.",
    specs: SPECS_TAPAS,
    opciones: [
      { nombre: "Diseño", tipo: "foto", valores: disenos.map(([s, txt], i) => ({ txt, foto: i + 1, mini: `tapas-valvula/mini/${s}` })) },
      VALVULA,
    ],
  }, extra);
}
window.PRODUCTOS.push(
  tapas("tapas-comida", "comida", "Comida",
    "Completo, palta, mote con huesillo y 8 antojos más para las ruedas de tu bici.",
    "Once antojos en miniatura que se atornillan en la válvula de tu bici: del completo italiano al mote con huesillo. Impresas en multicolor, con la rosca real de la válvula para que no se suelten.",
    [["completo", "Completo italiano"], ["palta", "Palta"], ["mote", "Mote con huesillo"], ["frutilla", "Frutilla"], ["choclo", "Choclo"], ["cono_helado", "Cono de helado"], ["banana", "Banana"], ["pina", "Piña"], ["dona", "Dona"], ["maki", "Maki"], ["lata", "Lata de bebida"]],
    { destacado: true }),
  tapas("tapas-deportes", "deportes", "Deportes y juegos",
    "Fútbol, básquetbol, tenis, golf, bola 8, dado y caballo de ajedrez.",
    "Para la bici del que no para: pelotas de fútbol, básquetbol, tenis y golf (con su tee), la bola 8, un dado y el caballo de ajedrez. Impresas en multicolor, con la rosca real de la válvula.",
    [["futbol", "Fútbol"], ["basquet", "Básquetbol"], ["tenis", "Tenis"], ["golf", "Golf"], ["bola8", "Bola 8"], ["dado", "Dado"], ["caballo", "Caballo de ajedrez"]]),
  tapas("tapas-personajes", "personajes", "Personajes",
    "Gato, calavera, moai, robot, ojo y más caras para tu bici.",
    "Caras con actitud para tus ruedas: gato, calavera, moai, robot, ojo, cerebro, calabaza y bomba de caricatura. Impresas en multicolor, con la rosca real de la válvula.",
    [["gato", "Gato"], ["calavera", "Calavera"], ["moai", "Moai"], ["robot", "Robot"], ["ojo", "Ojo"], ["cerebro", "Cerebro"], ["calabaza", "Calabaza"], ["bomba", "Bomba"]]),
  tapas("tapas-objetos", "objetos", "Objetos y naturaleza",
    "Gema, cono de tránsito, pila AA, tuerca, hongo y bellota.",
    "Objetos en miniatura que nadie espera ver en una rueda: una gema facetada, un cono de tránsito, una pila AA, una tuerca con su perno, un hongo y una bellota. Impresas en multicolor, con la rosca real de la válvula.",
    [["gema", "Gema"], ["cono_transito", "Cono de tránsito"], ["pila", "Pila AA"], ["tuerca", "Tuerca y perno"], ["hongo", "Hongo"], ["bellota", "Bellota"]]),
);
