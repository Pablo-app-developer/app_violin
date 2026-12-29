// Para agregar una lección, añade un elemento a la lista.
// Notas: cuerda (S = sol, R = re, L = la, M = mi) y dedo (0 al aire, 1, 2 o 3). "L1" es si.
import { nota } from './notas.js';

const leer = texto => texto.split(' ').map(x => nota('SRLM'.indexOf(x[0]), Number(x[1])));

export const LECCIONES = [
  {
    id: 'aire', titulo: 'Cuerdas al aire', detalle: 'Arco recto, sin apretar',
    consejo: 'Sin dedos. Pasa el arco a mitad de camino entre el puente y el diapasón, y busca un sonido parejo.',
    notas: leer('L0 L0 R0 R0 L0 M0 M0 L0 R0 S0 S0 R0 L0'),
  },
  {
    id: 'uno', titulo: 'Primer dedo', detalle: 'Si en la cuerda la',
    consejo: 'Pon el índice en la primera marca. Muñeca recta y pulgar suelto. Si algo te duele, para y descansa.',
    notas: leer('L0 L1 L0 L1 L1 L0 L1 L0'),
  },
  {
    id: 'dos', titulo: 'Segundo dedo', detalle: 'Do♯ en la cuerda la',
    consejo: 'Deja el primer dedo puesto cuando bajes el segundo: te sirve de apoyo.',
    notas: leer('L0 L1 L2 L1 L0 L2 L1 L2 L0'),
  },
  {
    id: 'tres', titulo: 'Tercer dedo', detalle: 'Re, pegado al segundo',
    consejo: 'El tercero va casi tocando al segundo: hay solo medio tono entre ellos.',
    notas: leer('L0 L1 L2 L3 L2 L1 L0 L3 L2 L3 L0'),
  },
  {
    id: 'mi', titulo: 'Lo mismo en mi', detalle: 'Cuerda más aguda',
    consejo: 'La mano hace la misma forma. Solo cambia el codo, que se abre un poco.',
    notas: leer('M0 M1 M2 M3 M2 M1 M0 M2 M0'),
  },
  {
    id: 'escala', titulo: 'Escala de la mayor', detalle: 'Ocho notas, sube y baja',
    consejo: 'Al pasar a la cuerda mi, cambia el ángulo del arco sin tocar la cuerda vecina.',
    notas: leer('L0 L1 L2 L3 M0 M1 M2 M3 M3 M2 M1 M0 L3 L2 L1 L0'),
  },
  {
    id: 'estrellita', titulo: 'Estrellita', detalle: 'En la mayor, cuerdas la y mi',
    consejo: 'Usa todo lo que ya sabes de las cuerdas la y mi.',
    notas: leer(
      'L0 L0 M0 M0 M1 M1 M0 L3 L3 L2 L2 L1 L1 L0 ' +
      'M0 M0 L3 L3 L2 L2 L1 M0 M0 L3 L3 L2 L2 L1 ' +
      'L0 L0 M0 M0 M1 M1 M0 L3 L3 L2 L2 L1 L1 L0'),
  },
  {
    id: 'himno', titulo: 'Himno a la alegría', detalle: 'En re mayor, cuerdas re y la',
    consejo: 'Ahora en la cuerda re. El la se toca al aire.',
    notas: leer(
      'R2 R2 R3 L0 L0 R3 R2 R1 R0 R0 R1 R2 R2 R1 R1 ' +
      'R2 R2 R3 L0 L0 R3 R2 R1 R0 R0 R1 R2 R1 R0 R0'),
  },
];
