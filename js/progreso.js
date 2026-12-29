import { SEMITONOS, semitonosDe } from './notas.js';

// Registro de práctica. Vive en el almacenamiento de este navegador.
const CLAVE = 'violin-al-oido';

export const progresoVacio = () => ({ total: 0, notas: {}, dias: {}, terminadas: {}, clases: {}, ritmo: {}, avance: null });

/** Completa lo que falte y convierte los datos de la primera versión publicada. */
export function normalizar(p) {
  if (p?.notes) {
    const notas = Object.fromEntries(Object.entries(p.notes).map(([k, v]) => [k, { n: v.n, abs: v.abs, suma: v.sum }]));
    p = { total: p.total, notas, dias: p.days, terminadas: p.done };
  }
  return { ...progresoVacio(), ...p };
}

export function cargar(almacen = globalThis.localStorage) {
  let datos = {};
  try { datos = JSON.parse(almacen.getItem(CLAVE)) || {}; } catch { /* sin datos o bloqueado */ }
  return { ajustes: datos.ajustes || {}, progreso: normalizar(datos.progreso || datos.st) };
}

export function guardar(datos, almacen = globalThis.localStorage) {
  try { almacen.setItem(CLAVE, JSON.stringify(datos)); } catch { /* la app funciona sin guardar */ }
}

/** Fecha local AAAA-MM-DD (toISOString daría la fecha UTC). */
export const fechaLocal = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/** Anota a cuántas centésimas cayó el dedo en el primer intento. */
export function registrar(progreso, nota, desvio, dia = fechaLocal()) {
  const { cuerda, dedo } = nota, semitonos = semitonosDe(nota);
  // La clave corta es la de la posición común; las demás llevan los semitonos.
  const clave = `${cuerda}-${dedo}` + (semitonos === SEMITONOS[dedo] ? '' : `-${semitonos}`);
  const n = progreso.notas[clave] || { n: 0, abs: 0, suma: 0 };
  const d = progreso.dias[dia] || { n: 0, abs: 0 };
  progreso.notas[clave] = { n: n.n + 1, abs: n.abs + Math.abs(desvio), suma: n.suma + desvio };
  progreso.dias[dia] = { n: d.n + 1, abs: d.abs + Math.abs(desvio) };
  progreso.total++;
}

/** Anota una pasada a tempo. @param parte de 0 a 1, cuántas notas entraron a tiempo */
export function registrarRitmo(progreso, id, parte, tempo, dia = fechaLocal()) {
  const antes = progreso.ritmo[id];
  progreso.ritmo[id] = { veces: (antes?.veces || 0) + 1, ultima: parte, tempo, mejor: Math.max(parte, antes?.mejor || 0), dia };
}

/** Dónde va la persona en las clases: el avance más nuevo de dos dispositivos. avance = { clase, paso, cuando } */
export const avanceMasNuevo = (a, b) => (b?.cuando ?? 0) > (a?.cuando ?? 0) ? b : a;

/** Notas practicadas, de la más difícil a la más fácil. */
export const resumen = progreso => Object.entries(progreso.notas)
  .map(([clave, v]) => {
    const [cuerda, dedo, semitonos = SEMITONOS[dedo]] = clave.split('-').map(Number);
    return { cuerda, dedo, semitonos, desvio: v.abs / v.n, tendencia: v.suma / v.n };
  })
  .sort((a, b) => b.desvio - a.desvio);
