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
import { DEL_LIBRO, claseDelLibro } from './clases-libro.js';

export const CLASES = [
  {
    id: 'clase-1',
    titulo: 'Clase 1: un sonido limpio',
    detalle: 'Arco, postura y cuerdas al aire',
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
          'Antes de girar nada, pulsa en el dibujo el círculo de la cuerda que vas a afinar.',
          'Cerca de la nota, usa el microafinador, el tornillo pequeño del cordal. Lejos, la clavija, con giros mínimos y tocando después de cada uno.',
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
          'Dobla y estira el pulgar cinco veces, y golpea suave con el índice y con el meñique, sin soltar el lápiz.',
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
  ...DEL_LIBRO.map(claseDelLibro),
];
