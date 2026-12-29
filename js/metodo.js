// Ejercicios de Franz Wohlfahrt, "Easiest Elementary Method for Beginners", Op. 38
// (Carl Fischer, Nueva York, 1882; dominio público). Transcritos a mano de la edición escaneada.
//
// alumno:  cuerda (S, R, L, M) y dedo. "b" = el dedo medio tono más cerca de la cejilla: M1b es fa.
// maestro: nota en notación inglesa (A3 = la3). "+" une las notas de un acorde.
// En ambas voces: sin marca es negra, "/" al final es corchea, "-" es silencio y "|" separa compases.
import { nota } from './notas.js';

const LIBRO = [
  {
    numero: 1, seccion: 'Las cuerdas al aire',
    alumno: 'L0 L0 | M0 M0 | M0 M0 | L0 L0 | L0 L0 | M0 M0 | M0 M0 | L0 L0',
    maestro: 'A3/ C4/ E4/ A4/ | C5 B4/ A4/ | G#4/ E4/ F#4/ G#4/ | A4/ E4/ C4/ A3/ | ' +
      'A3/ C4/ E4/ A4/ | C5 B4/ A4/ | G#4/ E4/ F#4/ G#4/ | A4/ A3/ A3',
  },
  {
    numero: 2, seccion: 'Las cuerdas al aire',
    alumno: 'S0 S0 | R0 R0 | R0 R0 | S0 S0 | S0 S0 | R0 R0 | R0 R0 | S0 S0',
    maestro: 'B4/ D5/ B4/ D5/ | C5/ A4/ F#5 | C5/ A5/ G5/ F#5/ | G5/ B4/ D5 | ' +
      'B4/ D5/ B4/ D5/ | C5/ A4/ F#5 | C5/ A5/ G5/ F#5/ | G5 -',
  },
  {
    numero: 3, seccion: 'Las cuerdas al aire y el primer dedo',
    alumno: 'L0 L0 | M0 M0 | M1b M1b | M0 M0 | L0 L0 | L1 L1 | L0 L0 | L0 -',
    maestro: 'A3/ B3/ C4/ D4/ | C4/ B3/ C4/ A3/ | D4/ A3/ D4/ A3/ | C4/ A3/ C4/ A3/ | ' +
      'C4/ E4/ A4/ E4/ | E4/ F4/ E4/ D4/ | C4 C4+E4 | C4+E4 -',
  },
  {
    numero: 4, seccion: 'Las cuerdas al aire y el primer dedo',
    alumno: 'S0 S0 | R0 R0 | R1 R1 | R0 R0 | S0 S0 | S1 R0 | S0 S0 | S0 -',
    maestro: 'G4+B4 G4+B4 | F#4+A4 - | G4+C5 G4+C5 | G4+B4 -/ D5/ | ' +
      'B5/ G5/ D5/ B4/ | D5/ C5/ A4/ F#4/ | G4 D4+B4 | B3+G4 -',
  },
];

const SEMITONO = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** "G#4" → 68 */
export function midiDe(texto) {
  const [, letra, sostenido, octava] = texto.match(/^([A-G])(#?)(\d)$/);
  return 12 * (Number(octava) + 1) + SEMITONO[letra] + (sostenido ? 1 : 0);
}

function leerVoz(texto, leerNota) {
  let tiempo = 0;
  return texto.split(' | ').flatMap((parte, compas) => parte.split(' ').map(x => {
    const dura = x.endsWith('/') ? 0.5 : 1, simbolo = x.replace('/', '');
    const evento = { ...(simbolo === '-' ? { silencio: true } : leerNota(simbolo)), compas, inicio: tiempo, dura };
    tiempo += dura;
    return evento;
  }));
}

export const EJERCICIOS = LIBRO.map(e => {
  const alumno = leerVoz(e.alumno, x => nota('SRLM'.indexOf(x[0]), Number(x[1]), x[2] === 'b' ? -1 : 0));
  return {
    numero: e.numero,
    seccion: e.seccion,
    compases: e.alumno.split(' | ').length,
    porCompas: 2, // todos están en 2/4
    alumno,       // con silencios, para dibujar
    notas: alumno.filter(n => !n.silencio),
    maestro: leerVoz(e.maestro, x => ({ midis: x.split('+').map(midiDe) })),
  };
});

export const ejercicio = numero => EJERCICIOS.find(e => e.numero === numero);
