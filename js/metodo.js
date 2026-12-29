// Convierte los ejercicios de libro.js y las melodías de canciones.js en notas con cuerda, dedo, inicio y duración.
// Los tiempos se miden en negras.
import { PARTITURAS } from './canciones.js';
import { LIBRO } from './libro.js';
import { CUERDAS } from './notas.js';

const LETRAS = 'CDEFGAB', SEMITONO = [0, 2, 4, 5, 7, 9, 11];
const DURACION = { '': 1, '/': 0.5, '//': 0.25, _: 2, '=': 4 };

/** Escalón en el pentagrama sin contar alteraciones: do4 = 28. */
const escalon = (letra, octava) => Number(octava) * 7 + LETRAS.indexOf(letra);

/** "G#4" → 68. `tono` ("F#" o "Bb") altera esa letra, salvo que lleve n (natural). */
export function midiDe(texto, tono = '') {
  const [, letra, signo, octava] = texto.match(/^([A-G])([#bn]?)(\d)$/);
  const alteracion = signo || (tono[0] === letra ? tono[1] : '');
  return 12 * (Number(octava) + 1) + SEMITONO[LETRAS.indexOf(letra)] + ({ '#': 1, b: -1 }[alteracion] || 0);
}

const AIRE = [['G', 3], ['D', 4], ['A', 4], ['E', 5]].map(([l, o]) => escalon(l, o));

/** Cuerda y dedo en primera posición. Con cuartoDedo usa la cuerda más grave. */
export function digitar(texto, cuartoDedo = false) {
  const e = escalon(texto[0], texto.at(-1)), midi = midiDe(texto);
  let cuerda = CUERDAS.findLastIndex(c => c.midi <= midi);
  if (cuartoDedo) cuerda--;
  return { cuerda, dedo: e - AIRE[cuerda], midi };
}

/** @returns eventos de una voz; cada uno con compas, parte, inicio y dura */
function leerVoz(texto, leerNota) {
  let tiempo = 0, compas = -1;
  return texto.split(' || ').flatMap((trozo, parte) => trozo.split(' | ').flatMap(c => {
    compas++;
    return c.split(' ').map(x => {
      const [, abre, nombre, cuarto, figura, puntillo, cierra] = x.match(/^(\(?)([A-G#bn\d+]+|-)(\*?)(\/{0,2}|_|=)(\.?)(\)?)$/);
      const dura = DURACION[figura] * (puntillo ? 1.5 : 1);
      const evento = {
        ...(nombre === '-' ? { silencio: true } : leerNota(nombre, Boolean(cuarto))),
        ...(abre && { abre: true }), ...(cierra && { cierra: true }),
        compas, parte, inicio: tiempo, dura,
      };
      tiempo += dura;
      return evento;
    });
  }));
}

// Cada acorde: bajo, quinta del bajo y las dos notas de arriba.
const ACORDES = {
  C: [48, 43, [52, 55]], F: [41, 48, [53, 57]], G: [43, 50, [55, 59]],
  D: [50, 45, [54, 57]], Dm: [50, 45, [53, 57]], Am: [45, 52, [57, 60]],
};

/** Acompañamiento: el bajo en los tiempos fuertes y el acorde en los demás. */
function acompanar(e, alumno, porCompas, paso) {
  return e.acordes.split(' | ').flatMap((texto, compas) => {
    if (texto === '-') return [];
    const suyas = alumno.filter(n => n.compas === compas), inicio = suyas[0].inicio;
    const largo = suyas.at(-1).inicio + suyas.at(-1).dura - inicio, nombres = texto.split(' ');
    return Array.from({ length: Math.round(largo / paso) }, (_, i) => {
      const [bajo, quinta, arriba] = ACORDES[nombres[Math.floor((i * paso * nombres.length) / porCompas)]];
      const fuerte = porCompas === 3 && paso === 1 ? i === 0 : i % 2 === 0;
      const midis = !fuerte ? arriba : [i === 2 && nombres.length === 1 ? quinta : bajo];
      return { midis, compas, parte: 0, inicio: inicio + i * paso, dura: paso };
    });
  });
}

function construir(e) {
  const [arriba, abajo] = e.compas.split('/').map(Number);
  const alumno = leerVoz(e.alumno, digitar);
  const acorde = x => ({ midis: x.split('+').map(n => midiDe(n, e.tono)) });
  const porCompas = (arriba * 4) / abajo;
  const maestro = e.maestro ? leerVoz(e.maestro, acorde) : acompanar(e, alumno, porCompas, abajo === 8 ? 1.5 : 1);
  for (const [numero, texto] of Object.entries(e.bajo || {})) {
    const desde = maestro.find(n => n.compas === numero - 1);
    maestro.push(...leerVoz(texto, acorde).map(n => ({ ...n, compas: desde.compas, parte: desde.parte, inicio: desde.inicio + n.inicio })));
  }
  const partes = [...new Set(alumno.map(n => n.parte))].map(p => {
    const suyas = alumno.filter(n => n.parte === p), ultima = suyas.at(-1);
    return { inicio: suyas[0].inicio, largo: ultima.inicio + ultima.dura - suyas[0].inicio };
  });
  return {
    id: e.id ?? e.numero,
    numero: e.numero,
    titulo: e.titulo || `N.º ${e.numero}`,
    aire: e.aire || '',
    arriba, abajo,
    porCompas,
    pulso: 4 / abajo,            // lo que dura cada tiempo contado, en negras
    anacrusa: e.anacrusa || 0,
    repite: !e.id && e.repite !== false,
    compases: alumno.at(-1).compas + 1,
    partes,
    alumno,                      // con silencios, para dibujar
    notas: alumno.filter(n => !n.silencio),
    maestro,
  };
}

export const EJERCICIOS = LIBRO.map(construir);
export const CANCIONES = PARTITURAS.map(construir);

/** @param id número del libro o id de una canción */
export const ejercicio = id => [...EJERCICIOS, ...CANCIONES].find(e => e.id === id);
