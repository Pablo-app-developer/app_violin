// Convierte los ejercicios del libro y las melodías de canciones.js en notas con cuerda, dedo, inicio y duración.
// Los tiempos se miden en negras.
import { PARTITURAS } from './canciones.js';
import { LIBRO } from './libro.js';
import { LIBRO_2 } from './libro-2.js';
import { CUERDAS } from './notas.js';

const LETRAS = 'CDEFGAB', SEMITONO = [0, 2, 4, 5, 7, 9, 11];
const DURACION = { '': 1, '/': 0.5, '//': 0.25, _: 2, '=': 4 };

/** Escalón en el pentagrama sin contar alteraciones: do4 = 28. */
const escalon = (letra, octava) => Number(octava) * 7 + LETRAS.indexOf(letra);

/** "G#4" → 68. `tono` ("F#C#", "Bb") altera esas letras, salvo que la nota lleve su propio signo o n (natural). */
export function midiDe(texto, tono = '') {
  const [, letra, signo, octava] = texto.match(/^([A-G])([#bn]?)(\d)$/);
  const alteracion = signo || tono[tono.indexOf(letra) + 1 || tono.length];
  return 12 * (Number(octava) + 1) + SEMITONO[LETRAS.indexOf(letra)] + ({ '#': 1, b: -1 }[alteracion] || 0);
}

const AIRE = [['G', 3], ['D', 4], ['A', 4], ['E', 5]].map(([l, o]) => escalon(l, o));

function enCuerda(texto, tono, cuerda) {
  const midi = midiDe(texto, tono), dedo = escalon(texto[0], texto.at(-1)) - AIRE[cuerda];
  return { cuerda, dedo: dedo || Number(midi > CUERDAS[cuerda].midi), midi };
}

/** Cuerda y dedo en primera posición. Con cuartoDedo usa la cuerda más grave. */
export function digitar(texto, cuartoDedo = false, tono = '') {
  const cuerda = CUERDAS.findLastIndex(c => c.midi <= midiDe(texto, tono));
  return enCuerda(texto, tono, cuerda - Number(cuartoDedo));
}

/** Dos notas en cuerdas vecinas; si hay varias formas, la que menos usa el cuarto dedo. */
export function digitarDoble(textos, tono = '') {
  const [baja, alta] = [...textos].sort((a, b) => midiDe(a, tono) - midiDe(b, tono));
  const formas = [2, 1, 0].map(c => [enCuerda(baja, tono, c), enCuerda(alta, tono, c + 1)])
    .filter(f => f.every(n => n.dedo >= 0 && n.dedo <= 4 && n.midi >= CUERDAS[n.cuerda].midi));
  const cuartos = f => f.filter(n => n.dedo === 4).length;
  const notas = formas.sort((a, b) => cuartos(a) - cuartos(b))[0];
  return { ...notas[1], notas };
}

const SIGNOS = /^(\(?)([UV]?)([A-G#bn\d+]+|-)(\*?)(\/{0,2}|_|=)(\.?)(t?)([!>]*)(~?)(\)?)$/;

/** @returns eventos de una voz; cada uno con compas, parte, inicio y dura */
function leerVoz(texto, leerNota) {
  let tiempo = 0, compas = -1;
  const eventos = texto.split(' || ').flatMap((trozo, parte) => trozo.split(' | ').flatMap(c => {
    compas++;
    return c.split(' ').map(x => {
      const [, abre, arco, nombre, cuarto, figura, puntillo, tresillo, marca, une, cierra] = x.match(SIGNOS);
      const dura = DURACION[figura] * (puntillo ? 1.5 : 1) * (tresillo ? 2 / 3 : 1);
      const evento = {
        ...(nombre === '-' ? { silencio: true } : leerNota(nombre, Boolean(cuarto))),
        ...(abre && { abre: true }), ...(cierra && { cierra: true }), ...(tresillo && { tresillo: true }),
        ...(arco && { arco }), ...(marca && { marca }), ...(une && { une: true }),
        compas, parte, inicio: tiempo, dura, suena: dura,
      };
      tiempo += dura;
      return evento;
    });
  }));
  // Una nota prolongada suena una sola vez: la primera dura todo y las demás solo se dibujan.
  let primera = null;
  for (const e of eventos) {
    if (primera) { e.sigue = true; primera.suena += e.dura; }
    if (!e.une) primera = null;
    else primera ??= e;
  }
  return eventos;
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
      return { midis, compas, parte: 0, inicio: inicio + i * paso, dura: paso, suena: paso };
    });
  });
}

const midisDe = e => (e.notas ?? [e]).map(n => n.midi).join('+');

/** Notas que se practican una por una. Las semicorcheas repetidas cuentan como una sola. */
function paraPracticar(alumno) {
  const notas = [];
  let antes = null;
  for (const e of alumno) {
    if (!e.silencio) {
      const repetida = antes && e.dura <= 0.25 && antes.dura <= 0.25 && midisDe(antes) === midisDe(e);
      if (!e.sigue && !repetida) notas.push(e);
      e.turno = notas.length - 1;
    }
    antes = e.silencio ? null : e;
  }
  return notas;
}

function construir(e) {
  const [arriba, abajo] = e.compas.split('/').map(Number), armadura = e.armadura || '';
  const alumno = leerVoz(e.alumno, (x, cuarto) => x.includes('+') ? digitarDoble(x.split('+'), armadura) : digitar(x, cuarto, armadura));
  const acorde = x => ({ midis: x.split('+').map(n => midiDe(n, e.tono || armadura)) });
  const porCompas = (arriba * 4) / abajo;
  const maestro = e.maestro ? leerVoz(e.maestro, acorde) : e.acordes ? acompanar(e, alumno, porCompas, abajo === 8 ? 1.5 : 1) : [];
  for (const [numero, texto] of Object.entries(e.bajo || {})) {
    const desde = maestro.find(n => n.compas === numero - 1);
    maestro.push(...leerVoz(texto, acorde).map(n => ({ ...n, bajo: true, compas: desde.compas, parte: desde.parte, inicio: desde.inicio + n.inicio })));
  }
  const partes = [...new Set(alumno.map(n => n.parte))].map(p => {
    const suyas = alumno.filter(n => n.parte === p), ultima = suyas.at(-1);
    return { inicio: suyas[0].inicio, largo: ultima.inicio + ultima.dura - suyas[0].inicio };
  });
  // Número de cada compás: la anacrusa no se cuenta, porque completa el compás anterior.
  const numeros = [];
  for (const n of alumno) if (numeros[n.compas] === undefined) {
    numeros[n.compas] = (numeros[n.compas - 1] ?? 0) + (e.anacrusa && partes.some(p => p.inicio === n.inicio) ? 0 : 1);
  }
  return {
    id: e.id ?? e.numero,
    numero: e.numero,
    titulo: e.titulo || `N.º ${e.numero}`,
    aire: e.aire || '',
    arriba, abajo, armadura,
    porCompas,
    pulso: 4 / abajo,            // lo que dura cada tiempo contado, en negras
    anacrusa: e.anacrusa || 0,
    repite: e.repite ?? !e.acordes,
    compases: alumno.at(-1).compas + 1,
    numeros,
    partes,
    alumno,                      // con silencios y prolongaciones, para dibujar y para oír
    notas: paraPracticar(alumno),
    maestro,
  };
}

/** Tramos que se tocan, en orden, con las repeticiones que indica el libro. */
export function recorrido({ partes, repite, porCompas }) {
  if (repite === true) return partes.flatMap(p => [p, p]);
  if (!repite) return partes;
  const [primera, ...resto] = partes;
  const segundaVez = repite === 'casilla' ? { ...primera, largo: primera.largo - porCompas } : primera;
  return [primera, segundaVez, ...resto];
}

/** Lo que suena al escuchar una pieza, o los compases [desde, hasta], sin repetir y sin la primera casilla. */
export function deCorrido(pieza, [desde, hasta] = [1, Infinity]) {
  const suyos = pieza.alumno.filter(n => (desde === 1 || pieza.numeros[n.compas] >= desde) && pieza.numeros[n.compas] <= hasta);
  const inicio = suyos[0].inicio, fin = suyos.at(-1).inicio + suyos.at(-1).dura;
  if (pieza.repite !== 'casilla') return [{ inicio, largo: fin - inicio }];
  const salta = pieza.partes[0].largo - pieza.porCompas, sigue = pieza.partes[0].largo; // la casilla 1 es el último compás de la primera parte
  if (fin <= salta || inicio >= sigue) return [{ inicio, largo: fin - inicio }];
  return [{ inicio, largo: salta - inicio }, { inicio: sigue, largo: fin - sigue }];
}

export const EJERCICIOS = [...LIBRO, ...LIBRO_2].map(construir);
export const CANCIONES = PARTITURAS.map(construir);

const TODOS = new Map([...EJERCICIOS, ...CANCIONES].map(e => [e.id, e]));

/** @param id número del libro, o id de un arpegio o de una canción */
export const ejercicio = id => TODOS.get(id);
