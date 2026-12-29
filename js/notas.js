// Cuerdas, dedos y notas. Las notas se guardan como número MIDI (la4 = 69).

/** De la más grave a la más aguda. */
export const CUERDAS = [
  { nombre: 'Sol', midi: 55 },
  { nombre: 'Re', midi: 62 },
  { nombre: 'La', midi: 69 },
  { nombre: 'Mi', midi: 76 },
];

/** Semitonos desde la cuerda al aire para cada dedo, con la mano en su forma más común (2 y 3 juntos). */
export const SEMITONOS = [0, 2, 4, 5, 7];

const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];

export const nombreNota = midi => NOMBRES[midi % 12];

/** @param ajuste semitonos que se corre el dedo: -1 lo acerca a la cejilla */
export const nota = (cuerda, dedo, ajuste = 0) => ({
  cuerda,
  dedo,
  midi: CUERDAS[cuerda].midi + SEMITONOS[dedo] + ajuste,
});

/** Semitonos entre la cuerda al aire y la nota. */
export const semitonosDe = n => n.midi - CUERDAS[n.cuerda].midi;

export const frecuencia = (midi, la = 440) => la * 2 ** ((midi - 69) / 12);

/** Las notas que hay que tocar a la vez: una, o las dos de una doble cuerda. */
export const juntas = n => n.notas ?? [n];

// En primera posición, cada dedo cae en la letra siguiente: la cuerda y el dedo dicen qué nota se escribe.
const LETRAS = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], NATURAL = [0, 2, 4, 5, 7, 9, 11];
const LETRA_AL_AIRE = [4, 1, 5, 2], GRADO_AL_AIRE = [-5, -1, 3, 7];
const letraDe = n => (LETRA_AL_AIRE[n.cuerda] + n.dedo) % 7;

/** 1 si la nota lleva sostenido, -1 si lleva bemol, 0 si es natural. */
export const alteracionDe = n => ((n.midi - NATURAL[letraDe(n)] + 18) % 12) - 6;

/** Nombre como se escribe en la partitura: distingue si♭ de la♯. */
export const nombreDe = n => LETRAS[letraDe(n)] + (['♭', '', '♯'][alteracionDe(n) + 1] ?? '');

/** Altura en el pentagrama según la letra: 0 es la primera línea (mi4). */
export const gradoDe = n => GRADO_AL_AIRE[n.cuerda] + n.dedo;

/** Distancia en centésimas de semitono: positiva si suena alta, negativa si suena baja. */
export const centesimas = (hz, midi, la = 440) => 1200 * Math.log2(hz / frecuencia(midi, la));
