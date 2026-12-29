// Compara lo que sonó con lo escrito: a tiempo, tarde o antes. No usa el navegador, así se puede probar solo.
import { nivel } from './detector.js';
import { centesimas, nombreDe } from './notas.js';

const SUENA = 65;           // centésimas: más lejos es otra nota
const entre = (minimo, v, maximo) => Math.max(minimo, Math.min(v, maximo));
const medio = v => [...v].sort((a, b) => a - b)[v.length >> 1];

/**
 * Cuánto tarda un golpe en salir por el parlante y volver por el micrófono.
 * @param muestras sonido grabado durante la cuenta de entrada
 * @param golpes [{ t, hz }], con t en segundos desde el comienzo de la grabación
 * @returns segundos, o null si no se oyeron (por ejemplo, con audífonos)
 */
export function medirRetraso(muestras, tasa, golpes) {
  const bloque = 128, plana = new Float32Array(bloque).fill(1), tardanzas = [];
  golpes.forEach((g, i) => {
    const hasta = Math.min(g.t + 0.5, (golpes[i + 1]?.t ?? Infinity) + 0.02), curva = [];
    for (let k = Math.round(g.t * tasa); k + bloque <= Math.min(muestras.length, hasta * tasa); k += bloque) {
      curva.push(nivel(muestras.subarray(k, k + bloque), plana, g.hz, tasa));
    }
    const techo = Math.max(...curva), ruido = medio(curva);
    if (curva.length > 20 && techo > 0.0015 && techo > 6 * ruido) tardanzas.push((curva.findIndex(v => v > techo * 0.35) * bloque) / tasa);
  });
  if (tardanzas.length < 3) return null;
  const centro = medio(tardanzas);
  return tardanzas.filter(t => Math.abs(t - centro) < 0.025).length >= Math.max(3, golpes.length * 0.6) ? centro : null;
}

/**
 * @param escritas [{ t, dura, notas, larga }] en segundos; notas trae una nota, o dos si es doble cuerda
 * @param cuadros [{ t, hz, nivel, dobles }]: lecturas del micrófono; dobles guarda el desvío de cada nota de un acorde, por índice
 * @returns por cada nota escrita, { estado, desvio, afinacion, corta }
 *   estado: 'bien', 'pronto', 'tarde', 'falta', o 'sin' si se repite la nota y no se distingue dónde empieza
 */
function comparar(escritas, cuadros, retraso, margen, la) {
  const oidos = cuadros.map(c => ({ ...c, t: c.t - retraso }));
  const suena = (c, i) => {
    const { notas } = escritas[i];
    if (notas.length > 1) return Boolean(c?.dobles?.[i]?.every(d => d !== null && Math.abs(d) < SUENA));
    return Boolean(c?.hz) && Math.abs(centesimas(c.hz, notas[0].midi, la)) < SUENA;
  };
  const firma = e => e.notas.map(n => n.midi).join();
  let anterior = -Infinity, j0 = 0;
  return escritas.map((e, i) => {
    const previa = escritas[i - 1], pegada = previa && previa.t + previa.dura > e.t - 0.01;
    const desde = Math.max(e.t - entre(0.15, (previa?.dura ?? 1) * 0.6, 0.45), anterior + 0.03), hasta = e.t + entre(0.2, e.dura * 0.6, 0.45);
    while (j0 < oidos.length && oidos[j0].t < desde) j0++;
    let z = j0;
    while (z < oidos.length && oidos[z].t <= hasta) z++;

    let j = -1, oida = false;
    if (pegada && firma(previa) === firma(e)) {
      // Misma nota otra vez: se busca el corte entre los dos arcos.
      let corte = -1, hondo = 0.6;
      for (let k = j0; k < z; k++) {
        oida ||= suena(oidos[k], i);
        const cerca = (a, b) => Math.max(0, ...oidos.slice(Math.max(0, a), b).map(c => c.nivel));
        const baja = oidos[k].nivel / (Math.min(cerca(k - 7, k), cerca(k + 1, k + 8)) || Infinity);
        if (baja < hondo) { hondo = baja; corte = k; }
      }
      if (corte >= 0) {
        const llega = Math.max(...oidos.slice(corte + 1, corte + 8).map(c => c.nivel));
        for (let k = corte + 1; k < Math.min(oidos.length, corte + 12) && j < 0; k++) {
          if (suena(oidos[k], i) && oidos[k].nivel > (oidos[corte].nivel + llega) / 2) j = k;
        }
      }
    } else {
      for (let k = j0; k < z && j < 0; k++) if (suena(oidos[k], i) && (suena(oidos[k + 1], i) || suena(oidos[k + 2], i))) j = k;
    }
    if (j < 0) return { estado: oida ? 'sin' : 'falta' };

    const desvio = oidos[j].t - e.t, fin = e.t + e.dura;
    anterior = oidos[j].t;
    const durante = [];
    for (let k = j; k < oidos.length && oidos[k].t < fin - 0.03; k++) durante.push(oidos[k]);
    const claras = durante.slice(1).filter(c => suena(c, i));
    const lejos = claras.map(c => e.notas.length > 1 ? c.dobles[i].reduce((a, b) => Math.abs(a) > Math.abs(b) ? a : b) : centesimas(c.hz, e.notas[0].midi, la));
    return {
      estado: Math.abs(desvio) <= margen(e) ? 'bien' : desvio > 0 ? 'tarde' : 'pronto',
      desvio,
      afinacion: lejos.length > 2 ? medio(lejos) : null,
      corta: Boolean(e.larga) && claras.length < durante.length * 0.6,
    };
  });
}

/** Segundos de tolerancia: menos en las notas rápidas. */
const margenDe = e => e.dura < 0.4 ? 0.1 : 0.14;

/**
 * Evalúa una pasada completa.
 * @param retraso lo que mide medirRetraso, o null. Sin él solo se puede saber si las notas van parejas entre sí.
 * @param silencios [{ t, dura, compas }]
 */
export function evaluar({ escritas, silencios = [], cuadros, retraso, la = 440 }) {
  let relativo = false, notas;
  if (retraso === null) {
    relativo = true;
    retraso = 0.1;
    for (let vuelta = 0; vuelta < 2; vuelta++) {
      const halladas = comparar(escritas, cuadros, retraso, margenDe, la).filter(n => n.desvio !== undefined);
      if (halladas.length > 2) retraso += medio(halladas.map(n => n.desvio));
    }
  }
  notas = comparar(escritas, cuadros, retraso, margenDe, la);
  const tipico = medio(cuadros.filter(c => c.hz).map(c => c.nivel)) || Infinity;
  const invadidos = silencios.filter(s => {
    const dentro = cuadros.filter(c => c.t - retraso > s.t + 0.25 && c.t - retraso < s.t + s.dura - 0.12);
    return dentro.length > 4 && dentro.filter(c => c.nivel > tipico * 0.4).length > dentro.length / 2;
  });
  return { notas, invadidos, relativo };
}

const enLista = v => v.length < 2 ? `${v[0]}` : `${v.slice(0, -1).join(', ')} y ${v.at(-1)}`;
const enCompases = v => v.length === 1 ? `el compás ${v[0]}` : `los compases ${enLista(v)}`;

/**
 * Explica el resultado en palabras.
 * @param escritas las mismas notas de evaluar, con su número de compás
 * @param tolerancia centésimas que se admiten en la afinación
 */
export function explicar({ notas, invadidos, relativo }, escritas, tempo, tolerancia = 30) {
  const cuenta = e => notas.filter(n => n.estado === e).length;
  const [bien, tarde, pronto, falta, sin] = ['bien', 'tarde', 'pronto', 'falta', 'sin'].map(cuenta);
  const medidas = bien + tarde + pronto + falta, parte = medidas ? bien / medidas : 0;
  if (falta + sin === notas.length) {
    return { parte: 0, valido: false, titulo: 'No alcancé a oír las notas de esta pieza', lineas: ['Acerca el celular al violín y empieza a tocar cuando termine la cuenta.'] };
  }
  const lineas = [], fuera = tarde + pronto;
  if (fuera > 1 && tarde >= fuera * 0.7) lineas.push('Casi siempre entras tarde: prepara el dedo y el arco antes del golpe.');
  else if (fuera > 1 && pronto >= fuera * 0.7) lineas.push('Casi siempre te adelantas: espera el golpe antes de cambiar de nota.');
  else if (fuera > 1) lineas.push('A veces entras antes y a veces tarde: cuenta en voz baja mientras tocas.');

  // Dónde está lo difícil: los tres compases con más tropiezos
  const porCompas = new Map();
  notas.forEach((n, i) => {
    if (['tarde', 'pronto', 'falta'].includes(n.estado)) porCompas.set(escritas[i].compas, (porCompas.get(escritas[i].compas) || 0) + 1);
  });
  if (porCompas.size && parte < 0.95) {
    const peores = [...porCompas].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 3).map(([c]) => c).sort((a, b) => a - b);
    lineas.push(`Repasa ${enCompases(peores)}.`);
  }
  if (falta) lineas.push(falta === 1 ? 'Una nota no sonó como está escrita, o no la alcancé a oír.' : `${falta} notas no sonaron como están escritas, o no las alcancé a oír.`);
  const cortas = [...new Set(notas.flatMap((n, i) => n.corta ? [escritas[i].compas] : []))];
  if (cortas.length) lineas.push(`Sostén las notas largas hasta el final en ${enCompases(cortas.slice(0, 3))}.`);
  if (invadidos.length) lineas.push(`Deja callar el violín en el silencio de ${enCompases([...new Set(invadidos.map(s => s.compas))].slice(0, 3))}.`);
  const torcidas = [...new Set(notas.flatMap((n, i) => n.afinacion !== null && Math.abs(n.afinacion) > tolerancia ? [escritas[i].notas.map(nombreDe).join(' + ')] : []))];
  if (torcidas.length) lineas.push(`Revisa la afinación de ${enLista(torcidas.slice(0, 4)).toLowerCase()}.`);
  if (parte >= 0.9 && tempo < 132) lineas.push(`Ya puedes subir la velocidad a ${tempo + 4}.`);
  else if (parte < 0.6 && tempo > 40) lineas.push(`Prueba más lento, a ${Math.max(40, tempo - 8)}.`);
  if (sin) lineas.push(sin === 1 ? 'Una nota repetida no la pude medir: no distinguí dónde empezaba.' : `${sin} notas repetidas no las pude medir: no distinguí dónde empezaban.`);
  if (relativo) lineas.push('No oí el metrónomo por el micrófono, así que medí si vas parejo, no si entras justo con el golpe.');
  return { parte, valido: true, titulo: `Entraste a tiempo en ${bien} de ${medidas} notas`, lineas };
}
