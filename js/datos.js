/* =====================================================================
   DATOS DEL RESTAURANTE  —  ESTE ES EL ÚNICO ARCHIVO QUE NECESITAS EDITAR
   =====================================================================
   - Cambia textos, precios, horarios y fotos aquí. No toques los demás archivos.
   - Las fotos van en la carpeta img/ (platos en img/platos, local en img/local, 360 en img/360).
   - Si una foto todavía no existe, la página muestra un recuadro decorado en su lugar.
   - Precio: escribe el número (ej. 25 o 12.5). Si pones null, aparece "Consultar precio".
   - Respeta las comas y comillas: cada elemento termina en coma.
   ===================================================================== */

window.RESTAURANTE = {
  nombre: "La Ramadita de Grau",
  tipo: "Restaurante · Pollería",
  lema: "Sazón criolla y pollería en el corazón de Huaral",
  descripcion:
    "Cocina peruana casera en dos pisos amplios, con zona de juegos para los niños. Ven en familia o pide tu plato por WhatsApp.",

  // WhatsApp: código de país (51) + número, sin espacios ni signos.  [CONFIRMAR]
  whatsapp: "51999145324",
  telefono: "999 145 324",

  direccion: "Miguel Grau 565, Huaral, Lima",
  // Coordenadas del local (de Google Maps).
  ubicacion: { lat: -11.4888661, lng: -77.2068448 },
  enlaceGoogleMaps: "https://maps.app.goo.gl/bSiG7LZcqcbCUJ9Q6",
  // Vista de la fachada en Street View (angulo: hacia dónde mira la cámara).
  streetView: { lat: -11.4888202, lng: -77.2068302, angulo: 206 },

  // Valoración de Google (actualízala de vez en cuando).
  google: { puntaje: 5.0, opiniones: 3 },

  // LOGO (versiones livianas del logo original img/icono.png). Si cambias el logo, reemplaza estos archivos.
  logo: "img/logo.png",            // grande (portada), con fondo transparente
  logoChico: "img/logo-chico.png", // barra de arriba y pie

  /* ------------------------- LA CARTA DE HOY -------------------------
     Lo que se cocina hoy. Cámbialo cada mañana (igual que lo publicas en Facebook).
     [EJEMPLO] Los platos y precios de abajo son de muestra: reemplázalos por los reales.
     nota: texto corto debajo del título (opcional). precio: opcional, ej. { nombre: "Lomo saltado", precio: 15 }.    */
  cartaHoy: {
    nota: "Entrada + segundo · pregunta también por los platos extra",
    secciones: [
      { titulo: "Entradas", platos: [
        { nombre: "Papa a la huancaína" },
        { nombre: "Ensalada de fideos" },
        { nombre: "Sopa del día" },
      ] },
      { titulo: "Segundos", platos: [
        { nombre: "Ají de gallina" },
        { nombre: "Seco de cordero con frejoles" },
        { nombre: "Arroz con pollo" },
        { nombre: "Tallarín saltado" },
      ] },
      { titulo: "Platos extra", platos: [
        { nombre: "Chancho a la caja china" },
        { nombre: "Pollo a la brasa" },
      ] },
    ],
  },

  /* ------------------------- CARRUSEL DE PORTADA -------------------------
     Cada diapositiva: foto horizontal (mínimo 1600 px de ancho), un título corto y un texto.
     En el título, la barra | marca dónde salta a la siguiente línea.
     Puedes poner las que quieras (recomendado 3 a 5).                                          */
  portada: [
    { foto: "img/local/portada-1.jpg", antetitulo: "Restaurante · Pollería", titulo: "Sabor de casa, | hecho con cariño", texto: "Comida criolla y pollo a la brasa en el corazón de Huaral." },
    { foto: "img/local/portada-2.jpg", antetitulo: "Para toda la familia", titulo: "Ellos juegan, | tú disfrutas", texto: "Zona de juegos para los niños y dos pisos amplios para venir en grupo." },
    { foto: "img/local/portada-3.jpg", antetitulo: "Todos los días", titulo: "Menú del día | a tu medida", texto: "Entrada, segundo y refresco. Pregúntanos qué hay hoy." },
  ],
  // Segundos que dura cada diapositiva.
  segundosPorDiapositiva: 6,

  // Foto de respaldo para compartir en redes (Facebook/WhatsApp muestran esta imagen).
  fotoPortada: "img/local/portada-1.jpg",

  // Cifras que aparecen animadas (número + texto).
  cifras: [
    { numero: 5.0, decimales: 1, texto: "de puntaje en Google" },
    { numero: 2, texto: "pisos para atenderte" },
    { numero: 15, prefijo: "+", texto: "platos en la carta" },
  ],

  /* ------------------------- OPINIONES -------------------------
     Copia opiniones reales de Google (con el permiso de quien la escribió si pones su nombre).  */
  opiniones: [
    { texto: "La comida espectacular, muy buen precio y atención de calidad.", autor: "Victor S.", estrellas: 5 },
  ],

  /* ------------------------- HORARIOS (confirmados: 7:00 a 5:00 p. m.) -------------------------
     dia: 0 = domingo, 1 = lunes ... 6 = sábado.
     turnos: lista de horarios en formato 24 h ("07:00"). Si un día cierra, deja turnos: [].   */
  /* Días especiales: ese día manda sobre el horario normal, y la web avisa desde una semana antes.
     turnos: [] = cerrado. Si solo cambia la hora: turnos: [{ nombre: "Almuerzo", desde: "07:00", hasta: "13:00" }] */
  feriados: [
    { fecha: "2027-01-01", motivo: "Año Nuevo", turnos: [] },
  ],
  horarios: [
    { dia: 1, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 2, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 3, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 4, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 5, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 6, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
    { dia: 0, turnos: [{ nombre: "Desayuno", desde: "07:00", hasta: "11:30" }, { nombre: "Almuerzo", desde: "11:30", hasta: "17:00" }] },
  ],

  /* ------------------------- LO QUE NOS HACE ESPECIALES ------------------------- */
  // icono: juegos, olla, menu, pisos, familia, brasa, llevar, reloj (dibujos propios de la página).
  // foto (opcional): imagen de fondo de la tarjeta, ej. "img/local/juegos.jpg".
  destacados: [
    { icono: "juegos", titulo: "Zona de juegos", texto: "Los niños se divierten mientras tú disfrutas tu comida.", foto: "img/local/juegos.jpg" },
    { icono: "olla", titulo: "Sazón criolla", texto: "Ají de gallina, seco, carapulcra y más platos de casa." },
    { icono: "brasa", titulo: "Pollo a la brasa", texto: "Dorado, jugoso y con sus cremas." },
    { icono: "menu", titulo: "Menú del día", texto: "Entrada, segundo y refresco, todos los días." },
    { icono: "pisos", titulo: "Dos pisos", texto: "Ambientes amplios para venir en familia o en grupo.", foto: "img/local/comedor-2.jpg" },
  ],

  /* ------------------------- CARTA -------------------------
     categoria: debe coincidir con uno de los nombres de "categorias".
     foto: nombre del archivo dentro de img/platos (ej. "ceviche.jpg").
     destacado: true pone la etiqueta "Favorito" y lo muestra en el carrusel "Favoritos de la casa".
     Foto recomendada: cuadrada o vertical (mínimo 900 px), plato al centro.          */
  categorias: ["Platos criollos", "Pollería", "Entradas", "Desayunos", "Bebidas"],

  platos: [
    { nombre: "Ají de gallina", categoria: "Platos criollos", precio: null, foto: "img/platos/aji-de-gallina.jpg", descripcion: "Cremoso, con papa amarilla, huevo y aceituna.", destacado: true },
    { nombre: "Arroz con pollo", categoria: "Platos criollos", precio: null, foto: "img/platos/arroz-con-pollo.jpg", descripcion: "Arroz verde al culantro con presa jugosa y sarsa criolla." },
    { nombre: "Seco de cordero", categoria: "Platos criollos", precio: null, foto: "img/platos/seco-de-cordero.jpg", descripcion: "Guiso al culantro con frejoles y arroz." },
    { nombre: "Carapulcra", categoria: "Platos criollos", precio: null, foto: "img/platos/carapulcra.jpg", descripcion: "Papa seca con cerdo, al estilo de casa." },
    { nombre: "Adobo de lechón", categoria: "Platos criollos", precio: null, foto: "img/platos/adobo.jpg", descripcion: "Lechón macerado en ají panca y chicha de jora." },
    { nombre: "Chancho a la caja china", categoria: "Platos criollos", precio: null, foto: "img/platos/caja-china.jpg", descripcion: "Carne dorada y crocante, con camote y ensalada.", destacado: true },
    { nombre: "Picante de cuy", categoria: "Platos criollos", precio: null, foto: "img/platos/picante-de-cuy.jpg", descripcion: "Cuy en salsa de ají con papas." },
    { nombre: "Sancochado", categoria: "Platos criollos", precio: null, foto: "img/platos/sancochado.jpg", descripcion: "Caldo sustancioso con carne y verduras." },
    { nombre: "Tallarín saltado", categoria: "Platos criollos", precio: null, foto: "img/platos/tallarin-saltado.jpg", descripcion: "Al wok con carne, cebolla y tomate." },

    // [CONFIRMAR] porciones y precios de la pollería.
    { nombre: "Pollo a la brasa (1/4)", categoria: "Pollería", precio: null, foto: "img/platos/pollo-cuarto.jpg", descripcion: "Con papas fritas, ensalada y cremas.", destacado: true },
    { nombre: "Pollo a la brasa (1/2)", categoria: "Pollería", precio: null, foto: "img/platos/pollo-medio.jpg", descripcion: "Para compartir, con papas y ensalada." },
    { nombre: "Pollo a la brasa entero", categoria: "Pollería", precio: null, foto: "img/platos/pollo-entero.jpg", descripcion: "Ideal para la familia." },

    { nombre: "Ceviche", categoria: "Entradas", precio: null, foto: "img/platos/ceviche.jpg", descripcion: "Pescado fresco en limón, con camote y choclo.", destacado: true },
    { nombre: "Papa a la huancaína", categoria: "Entradas", precio: null, foto: "img/platos/papa-huancaina.jpg", descripcion: "Papa sancochada bañada en crema de ají amarillo." },

    // [CONFIRMAR] desayunos y bebidas que ofrecen.
    { nombre: "Desayuno criollo", categoria: "Desayunos", precio: null, foto: "img/platos/desayuno.jpg", descripcion: "Pregunta por las opciones del día." },
    { nombre: "Chicha morada (jarra)", categoria: "Bebidas", precio: null, foto: "img/platos/chicha.jpg", descripcion: "Preparada en casa." },
  ],

  /* ------------------------- RECORRIDO 360° -------------------------
     Cada "escena" es una foto 360 (panorámica completa, proporción 2:1, ej. 6000 x 3000).
     enlaces: flechas dentro de la foto para pasar a otra escena.
       - haciaEscena: el "id" de la otra escena.
       - angulo: hacia dónde está la flecha (0 = frente, 90 = derecha, -90 = izquierda, 180 = atrás).
       - inclinacion: altura de la flecha (0 = a la altura de los ojos, -20 = un poco hacia el piso).
     Mientras no existan las fotos, se muestra una imagen 360 de prueba.                          */
  recorrido360: {
    escenaInicial: "entrada",
    escenas: [
      { id: "entrada", titulo: "Entrada", foto: "img/360/entrada.jpg",
        enlaces: [{ haciaEscena: "primer-piso", texto: "Ir al primer piso", angulo: 0, inclinacion: -10 }] },
      { id: "primer-piso", titulo: "Primer piso", foto: "img/360/primer-piso.jpg",
        enlaces: [
          { haciaEscena: "entrada", texto: "Volver a la entrada", angulo: 180, inclinacion: -10 },
          { haciaEscena: "zona-juegos", texto: "Zona de juegos", angulo: 90, inclinacion: -10 },
          { haciaEscena: "segundo-piso", texto: "Subir al segundo piso", angulo: -90, inclinacion: 0 },
        ] },
      { id: "zona-juegos", titulo: "Zona de juegos", foto: "img/360/zona-juegos.jpg",
        enlaces: [{ haciaEscena: "primer-piso", texto: "Volver al primer piso", angulo: -90, inclinacion: -10 }] },
      { id: "segundo-piso", titulo: "Segundo piso", foto: "img/360/segundo-piso.jpg",
        enlaces: [{ haciaEscena: "primer-piso", texto: "Bajar al primer piso", angulo: 90, inclinacion: -10 }] },
    ],
  },

  /* ------------------------- PROMOCIONES Y FECHAS ESPECIALES -------------------------
     Sorteos, Día de la Madre, Día del Padre, Fiestas Patrias, Navidad...
     - desde / hasta: fechas en formato "AAAA-MM-DD". Solo se muestra mientras la fecha de hoy esté entre ambas;
       fuera de ese rango desaparece sola (y deja de parpadear el aviso de la barra).
     - etiqueta: texto corto del aviso que parpadea en la barra (ej. "¡Sorteo!", "Día de la Madre").
     - fechaSorteo (opcional): activa la cuenta regresiva. Formato "AAAA-MM-DDTHH:MM" (hora de Lima).
     - imagen: el flyer (vertical o cuadrado), en img/promociones/.
     [EJEMPLO] Reemplaza los textos con los del flyer real.                                              */
  promociones: [
    {
      tipo: "Gran Rifa Navideña",
      etiqueta: "¡Rifa!",
      titulo: "Gran Rifa Navideña",
      bajada: "¡Llegó la Gran Rifa! Esta Navidad en La Ramadita de Grau, tú puedes ganar. Ven con tu familia, disfruta de nuestra sazón y participa por increíbles premios.",
      aviso: "Entrega de tickets desde el domingo 15 de noviembre",
      desde: "2026-11-15",
      hasta: "2026-12-19",          // la rifa ya se realizó (19 de diciembre)
      fechaSorteo: "",              // [CONFIRMAR] ej. "2026-12-20T16:00" para mostrar la cuenta regresiva
      imagen: "img/promociones/rifa-navidena-2026.webp",
      sello: ["1 menú", "1 ticket"],   // el sello dorado: arriba = abajo
      pasos: ["Consume tu menú en La Ramadita", "Por cada menú recibes 1 ticket", "¡Mientras más vienes, más oportunidades de ganar!"],
      // premios: cantidad (opcional), texto y foto del premio RECORTADA (PNG sin fondo) en img/promociones/.
      // Se muestra sobre un escenario elegante (luz dorada, destellos y base con reflejo).
      premios: [
        { cantidad: 4, texto: "Bicicletas", foto: "img/promociones/premio-bicicletas.png?v=32" },
        { cantidad: 7, texto: "Canastas navideñas", foto: "img/promociones/premio-canastas.png?v=32" },
        { texto: "¡Y más sorpresas!", foto: "img/promociones/premio-sorpresas.png?v=32" },
      ],
      mensajeWhatsApp: "Hola, quisiera información sobre la Gran Rifa Navideña.",
    },
  ],

  /* ------------------------- RECUERDOS (promociones y sorteos pasados) -------------------------
     Cada recuerdo es un álbum pequeño. Pon las fotos en img/recuerdos/<carpeta>/ y lístalas aquí.
     portada: la foto que se ve en la tarjetita (si no se pone, se usa la primera).              */
  recuerdos: [
    { titulo: "Gran Rifa Navideña 2026", fecha: "Sábado 19 de diciembre de 2026",
      portada: "img/recuerdos/navidad-2026/1.jpg",
      fotos: [
        "img/recuerdos/navidad-2026/1.jpg", "img/recuerdos/navidad-2026/2.jpg", "img/recuerdos/navidad-2026/3.jpg",
        "img/recuerdos/navidad-2026/4.jpg", "img/recuerdos/navidad-2026/5.jpg", "img/recuerdos/navidad-2026/6.jpg",
        "img/recuerdos/navidad-2026/7.jpg", "img/recuerdos/navidad-2026/8.jpg", "img/recuerdos/navidad-2026/9.jpg",
        "img/recuerdos/navidad-2026/10.jpg", "img/recuerdos/navidad-2026/11.jpg", "img/recuerdos/navidad-2026/12.jpg",
        "img/recuerdos/navidad-2026/13.jpg", "img/recuerdos/navidad-2026/14.jpg", "img/recuerdos/navidad-2026/15.jpg",
        "img/recuerdos/navidad-2026/16.jpg", "img/recuerdos/navidad-2026/17.jpg",
      ] },
    { titulo: "Gran Rifa Navideña 2025", fecha: "Sábado 20 de diciembre de 2025",
      portada: "img/recuerdos/navidad-2025/12.jpg",
      fotos: [
        "img/recuerdos/navidad-2025/12.jpg", "img/recuerdos/navidad-2025/2.jpg", "img/recuerdos/navidad-2025/3.jpg",
        "img/recuerdos/navidad-2025/1.jpg", "img/recuerdos/navidad-2025/4.jpg", "img/recuerdos/navidad-2025/5.jpg",
        "img/recuerdos/navidad-2025/6.jpg", "img/recuerdos/navidad-2025/7.jpg", "img/recuerdos/navidad-2025/8.jpg",
        "img/recuerdos/navidad-2025/9.jpg", "img/recuerdos/navidad-2025/10.jpg", "img/recuerdos/navidad-2025/11.jpg",
      ] },
  ],

  /* ------------------------- GALERÍA DEL LOCAL ------------------------- */
  galeria: [
    { foto: "img/local/fachada.jpg", texto: "Nuestra fachada" },
    { foto: "img/local/comedor-1.jpg", texto: "Comedor del primer piso" },
    { foto: "img/local/juegos.jpg", texto: "Zona de juegos" },
    { foto: "img/local/comedor-2.jpg", texto: "Segundo piso" },
  ],

  // Redes sociales (deja "" si no tienen).
  redes: { facebook: "https://www.facebook.com/profile.php?id=61570904229904", instagram: "", tiktok: "" },
};
