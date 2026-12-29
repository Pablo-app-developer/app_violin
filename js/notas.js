// Cuerdas, dedos y notas. Las notas se guardan como número MIDI (la4 = 69).

/** De la más grave a la más aguda. */
export const CUERDAS = [
  { nombre: 'Sol', midi: 55 },
  { nombre: 'Re', midi: 62 },
  { nombre: 'La', midi: 69 },
  { nombre: 'Mi', midi: 76 },
];

/** Semitonos desde la cuerda al aire para cada dedo (0 = al aire). El 2 y el 3 van juntos. */
export const SEMITONOS = [0, 2, 4, 5];

const NOMBRES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const GRADOS = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];

export const nombreNota = midi => NOMBRES[midi % 12];

export const nota = (cuerda, dedo) => ({
  cuerda,
  dedo,
  midi: CUERDAS[cuerda].midi + SEMITONOS[dedo],
});

export const frecuencia = (midi, la = 440) => la * 2 ** ((midi - 69) / 12);

/** Distancia en centésimas de semitono: positiva si suena alta, negativa si suena baja. */
export const centesimas = (hz, midi, la = 440) => 1200 * Math.log2(hz / frecuencia(midi, la));

/** Altura en el pentagrama en clave de sol: 0 es la primera línea (mi4), 1 el primer espacio. */
export const gradoPentagrama = midi => (Math.floor(midi / 12) - 5) * 7 + GRADOS[midi % 12] - 2;
