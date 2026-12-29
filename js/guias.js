// Guías: cintas sobre el diapasón que muestran dónde cae cada dedo en primera posición.
import { SEMITONOS, nota } from './notas.js';

/** Semitonos desde la cejilla de las guías 1 a 4: el número de la guía es el del dedo. */
export const GUIAS = SEMITONOS.slice(1);

/** Distancia a la cejilla, en la unidad de `largo` (de la cejilla al puente). */
export const distancia = (largo, semitonos) => largo * (1 - 2 ** (-semitonos / 12));

/** Cuánto está corrida una guía según lo que sonó: positivo si está muy cerca del puente. */
export const corrida = (largo, semitonos, centesimas) =>
  distancia(largo, semitonos + centesimas / 100) - distancia(largo, semitonos);

/** Dónde cae el dedo respecto a las guías. */
export function dondeCae(semitonos) {
  const i = GUIAS.indexOf(semitonos);
  if (i >= 0) return `en la guía ${i + 1}`;
  return { 1: 'entre la cejilla y la guía 1', 3: 'entre las guías 1 y 2', 6: 'entre las guías 3 y 4', 8: 'un poco después de la guía 4' }[semitonos] || '';
}

export const TONALIDADES = [
  ['Do mayor o la menor', ''], ['Sol mayor o mi menor', 'F#'], ['Re mayor', 'F#C#'], ['La mayor', 'F#C#G#'],
  ['Fa mayor o re menor', 'Bb'], ['Si♭ mayor o sol menor', 'BbEb'], ['Mi♭ mayor', 'BbEbAb'],
];

const LETRAS = 'CDEFGAB', TONOS = [0, 2, 4, 5, 7, 9, 11], AL_AIRE = ['G', 'D', 'A', 'E'];

/** Las 16 posiciones de la mano en una tonalidad: cuatro dedos en cada cuerda. */
export function manoEn(armadura) {
  return AL_AIRE.flatMap((aire, cuerda) => [1, 2, 3, 4].map(dedo => {
    const i = LETRAS.indexOf(aire), letra = LETRAS[(i + dedo) % 7];
    const signo = { '#': 1, b: -1 }[armadura[armadura.indexOf(letra) + 1]] ?? 0;
    const semitonos = (TONOS[(i + dedo) % 7] - TONOS[i] + 12) % 12 + (armadura.includes(letra) ? signo : 0);
    return nota(cuerda, dedo, semitonos - SEMITONOS[dedo]);
  }));
}
