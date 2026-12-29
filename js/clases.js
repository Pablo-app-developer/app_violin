// Clases guiadas.
//
// Tipos de paso:
//   leer     instrucciones con temporizador, sin micrófono
//   afinar   se completa al afinar las cuatro cuerdas
//   arcadas  se completa con varias pasadas de arco de sonido limpio en una cuerda
//   serie    se completa al tocar afinada una lección (leccion) o un ejercicio del libro (ejercicio)
//   duo      la app toca la voz del maestro; no usa el micrófono
//
// `libro` es una cita de la edición de 1882. El resto del texto es de la app.
export const CLASES = [
  {
    id: 'clase-1',
    titulo: 'Clase 1: un sonido limpio',
    meta: 'Tocar las cuatro cuerdas al aire sin chillidos y sin rozar la cuerda vecina.',
    necesitas: 'Violín, arco, resina, un lápiz, un paño y, si puedes, un espejo.',
    pasos: [
      {
        tipo: 'leer', minutos: 3, titulo: 'Prepara el arco', lamina: 'arco',
        texto: [
          'Gira el tornillo hasta que entre la vara y las cerdas quepa más o menos un lápiz.',
          'Pasa la resina por las cerdas, de la nuez a la punta, unas cinco veces. Si es nueva, necesitará más.',
          'No toques las cerdas con los dedos: la grasa las hace resbalar.',
        ],
      },
      {
        tipo: 'afinar', minutos: 5, titulo: 'Afina las cuatro cuerdas',
        texto: [
          'Empieza por la cuerda la y sigue con re, sol y mi.',
          'Cerca de la nota, usa el tornillo fino. Lejos, la clavija, con giros muy pequeños y sin pasarte.',
        ],
      },
      {
        tipo: 'leer', minutos: 4, titulo: 'Encuentra la postura',
        texto: [
          'De pie, con los pies al ancho de los hombros. Todavía sin arco.',
          'Apoya el violín sobre la clavícula izquierda y deja caer la mandíbula en la barbada, sin apretar.',
          'Suelta los hombros y respira tres veces. Baja el violín, descansa y repite tres veces.',
          'Si algo te duele, para. Molestia no es progreso.',
        ],
      },
      {
        tipo: 'leer', minutos: 4, titulo: 'Agarra el arco, primero con un lápiz',
        texto: [
          'Deja la mano derecha colgando, floja. Así de suelta debe quedar.',
          'Pulgar doblado contra el lápiz, frente al dedo medio. Los demás caen encima, curvos.',
          'El meñique va apoyado arriba, sobre la punta y redondo.',
          'Cuando la mano no esté tensa, hazlo con el arco, junto a la nuez.',
        ],
      },
      {
        tipo: 'arcadas', minutos: 5, titulo: 'Ocho arcadas en la cuerda la', lamina: 'contacto',
        cuerda: 2, cantidad: 8,
        texto: [
          'Pon el arco a medio camino entre el puente y el diapasón, siempre paralelo al puente.',
          'Usa solo la mitad del arco. Cuatro tiempos hacia abajo, cuatro hacia arriba.',
          'Chillido: arco más lento. Ronco: menos presión. Débil: acércate un poco al puente.',
        ],
      },
      {
        tipo: 'serie', minutos: 6, titulo: 'Viaja por las cuatro cuerdas', leccion: 'aire',
        texto: [
          'Para cambiar de cuerda mueve el codo: sube hacia sol, baja hacia mi.',
          'Haz una pausa entre notas. Es mejor lento y limpio.',
        ],
      },
      {
        tipo: 'leer', minutos: 2, titulo: 'Cierra bien',
        texto: [
          'Graba 30 segundos de la cuerda la. Es tu punto de partida.',
          'Afloja el arco y limpia la resina de las cuerdas y del violín con el paño seco.',
        ],
      },
    ],
    tarea: [
      'Quince minutos al día, cinco días: afinar, ocho arcadas y «Cuerdas al aire».',
      'Estás listo para la clase 2 cuando te salgan ocho arcadas seguidas sin chillidos.',
    ],
  },
  {
    id: 'clase-2',
    titulo: 'Clase 2: el primer dedo',
    meta: 'Tocar los cuatro primeros ejercicios de Wohlfahrt, Op. 38, y acompañarte con la voz del maestro.',
    necesitas: 'Violín, arco con resina, el libro en la página 7 del PDF y, si puedes, audífonos.',
    pasos: [
      {
        tipo: 'afinar', minutos: 3, titulo: 'Afina las cuatro cuerdas',
        texto: ['La primero, y luego re, sol y mi.', 'Con la afinación justa sabrás si el dedo cayó bien.'],
      },
      {
        tipo: 'leer', minutos: 3, titulo: 'Lee el compás de 2/4',
        libro: 'Cada número, cada parte de él, comienza con la arqueada hacia abajo.',
        texto: [
          'Cada compás tiene dos tiempos. Cada negra dura uno: cuenta «un, dos».',
          'Cada negra lleva su propia pasada de arco: abajo, arriba, abajo, arriba.',
          'La doble barra con dos puntos significa «repite desde el comienzo».',
        ],
      },
      {
        tipo: 'serie', minutos: 4, titulo: 'Ejercicio 1: la y mi', ejercicio: 1,
        libro: 'Úsese una arqueada larga y vigorosa.',
        texto: ['Primero óyelo. Después tócalo despacio, nota por nota.'],
      },
      {
        tipo: 'serie', minutos: 4, titulo: 'Ejercicio 2: sol y re', ejercicio: 2,
        texto: ['Sube el codo derecho para llegar a sol. Las cuerdas graves piden un arco más lento.'],
      },
      {
        tipo: 'leer', minutos: 4, titulo: 'Pon el primer dedo', lamina: 'primerDedo',
        texto: [
          'Curva el índice y apóyalo sobre la yema, cerca de la uña. El pulgar solo acompaña, no aprieta.',
          'En sol, re y la, el dedo va separado de la cejilla.',
          'En mi es distinto: va casi pegado a la cejilla, porque de mi a fa hay solo medio tono.',
          'Sin arco, ponlo y levántalo diez veces en cada cuerda.',
        ],
      },
      {
        tipo: 'serie', minutos: 5, titulo: 'Ejercicio 3: fa y si', ejercicio: 3,
        libro: 'Este signo colocado sobre dos notas indica que entre ellas hay un semitono de distancia.',
        texto: ['Busca el corchete entre mi y fa: ahí el dedo cae pegado a la cejilla. En si, sepáralo.'],
      },
      {
        tipo: 'serie', minutos: 5, titulo: 'Ejercicio 4: mi y la', ejercicio: 4,
        texto: ['En el compás seis pasas de la, con el dedo, a re al aire: levanta el dedo y baja el codo a la vez.'],
      },
      {
        tipo: 'duo', minutos: 5, titulo: 'Toca con el maestro', ejercicios: [1, 2, 3, 4],
        texto: [
          'Pulsa «Solo el maestro»: oirás cuatro golpes y entras con él. Suena dos veces, como pide la repetición.',
          'Si te pierdes, no pares: espera el siguiente compás. Aquí la app no te corrige.',
        ],
      },
      {
        tipo: 'leer', minutos: 1, titulo: 'Cierra bien',
        texto: ['Afloja el arco y limpia la resina.', 'Anota cuál ejercicio te costó más: mañana empieza por ese.'],
      },
    ],
    tarea: [
      'Quince minutos al día, cinco días: afinar, un ejercicio nuevo o difícil y uno que ya te salga.',
      'Toca cada pieza varias veces seguidas y despacio, como pide Wohlfahrt en su prólogo.',
      'Estás listo para la clase 3 cuando toques los ejercicios 3 y 4 con el maestro sin parar.',
    ],
  },
];
