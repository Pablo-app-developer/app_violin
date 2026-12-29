// Dibujos SVG: el diapasón y el pentagrama.
import { GUIAS } from './guias.js';
import { CUERDAS, alteracionDe, frecuencia, gradoDe, juntas, nombreDe, semitonosDe } from './notas.js';

const NS = 'http://www.w3.org/2000/svg';
const MADERA = '#f3c88c', CLARO = '#fff1e6', TINTA = '#2c0a14';
export const BIEN = '#93e8b4', MAL = '#ffb27a';

function el(tipo, atributos, padre, texto) {
  const e = document.createElementNS(NS, tipo);
  for (const k in atributos) e.setAttribute(k, atributos[k]);
  if (texto != null) e.textContent = texto;
  padre.append(e);
  return e;
}

function degradado(defs, id, colores) {
  const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  for (const [offset, color] of colores) el('stop', { offset, 'stop-color': color }, g);
}

function alPulsar(boton, hacer) {
  boton.onclick = hacer;
  boton.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hacer(); }
  };
}

const CEJILLA = 74, SEMITONOS_VISIBLES = 8;
const fraccion = semitonos => 1 - 2 ** (-semitonos / 12); // parte de la cuerda que se acorta
const alturaCuerda = i => 210 - i * 50;
const posicion = (ancho, semitonos) =>
  CEJILLA + (ancho - CEJILLA - 16) * fraccion(Math.max(-0.2, Math.min(semitonos, SEMITONOS_VISIBLES))) / fraccion(SEMITONOS_VISIBLES);

/**
 * El violín visto por quien lo toca, con la voluta a la izquierda.
 * @param dedos notas cuyas posiciones se marcan
 * @param guias dibuja las cintas de las cuatro guías
 * @param alTocarDedo si se da, cada dedo se puede tocar y muestra su nota
 */
export function dibujarDiapason(svg, { objetivo, dedos, alTocarCuerda, guias, alTocarDedo }) {
  const w = svg.clientWidth || 600, h = 250;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const defs = el('defs', {}, svg);
  degradado(defs, 'ebano', [['0', '#4a3d3c'], ['.18', '#2a2122'], ['1', '#120c0e']]);
  degradado(defs, 'arce', [['0', '#f0b56e'], ['1', '#a4511f']]);
  el('path', { d: `M0 34 L${CEJILLA} 22 L${w} 14 V236 L${CEJILLA} 228 L0 216Z`, fill: 'url(#arce)' }, svg);
  el('path', { d: `M${CEJILLA} 28 L${w} 20 V230 L${CEJILLA} 222Z`, fill: 'url(#ebano)' }, svg);
  el('rect', { x: CEJILLA - 9, y: 24, width: 10, height: 202, rx: 3, fill: '#fff3df' }, svg);

  if (guias) GUIAS.forEach((semitonos, i) => {
    const x = posicion(w, semitonos), dy = ((x - CEJILLA) / (w - CEJILLA)) * 8;
    el('path', { d: `M${x} ${28 - dy} V${222 + dy}`, stroke: '#e8ddd3', 'stroke-width': 5, opacity: 0.5 }, svg);
    el('text', { x, y: 11, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#e9c4b8' }, svg, i + 1);
  });

  const buscadas = objetivo ? juntas(objetivo) : [];
  CUERDAS.forEach((c, i) => {
    const y = alturaCuerda(i), activa = buscadas.some(n => n.cuerda === i);
    el('line', { x1: 44, y1: y, x2: w, y2: y - (i - 1.5) * 2, stroke: activa ? CLARO : '#b9a9a2', 'stroke-width': 4.2 - i * 0.9 }, svg);

    const boton = el('g', { tabindex: 0, role: 'button', 'aria-label': `Oír la cuerda ${c.nombre.toLowerCase()}`, style: 'cursor:pointer' }, svg);
    el('circle', { cx: 28, cy: y, r: 22, fill: activa ? MADERA : '#2a1013', stroke: '#2a1013' }, boton);
    el('text', { x: 28, y: y + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: activa ? TINTA : CLARO }, boton, c.nombre);
    alPulsar(boton, () => alTocarCuerda(i));

    for (const n of dedos.filter(n => n.cuerda === i && n.dedo)) {
      const x = posicion(w, semitonosDe(n)), este = buscadas.some(b => b.cuerda === i && b.midi === n.midi), dedo = n.dedo;
      const g = alTocarDedo ? el('g', { tabindex: 0, role: 'button', 'aria-label': `${nombreDe(n)}, dedo ${dedo}, cuerda ${c.nombre.toLowerCase()}`, style: 'cursor:pointer' }, svg) : svg;
      el('circle', { cx: x, cy: y, r: este ? 19 : 12, fill: este ? MADERA : alTocarDedo || guias ? '#1d1416' : 'none', stroke: este ? CLARO : '#94807b', 'stroke-width': este ? 3 : 1.5 }, g);
      el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': este ? 17 : 13, 'font-weight': 700, fill: este ? TINTA : '#d5c3bc' }, g, dedo);
      if (!alTocarDedo) continue;
      el('text', { x, y: y - (este ? 23 : 16), 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: CLARO }, g, nombreDe(n));
      alPulsar(g, () => alTocarDedo(n));
    }
  });
  svg.dataset.punto = alTocarDedo ? 29 : -27; // el punto va al lado contrario del nombre
  const punto = el('g', { class: 'punto', visibility: 'hidden' }, svg);
  el('circle', { r: 9, stroke: '#120c0e', 'stroke-width': 3 }, punto);
}

/** Muestra dónde está cayendo el dedo según la frecuencia; con hz null lo oculta. */
export function moverPunto(svg, hz, objetivo, afinado, la) {
  const punto = svg.querySelector('.punto');
  if (!punto) return;
  if (!hz || !objetivo) return punto.setAttribute('visibility', 'hidden');
  const semitonos = 12 * Math.log2(hz / frecuencia(CUERDAS[objetivo.cuerda].midi, la));
  punto.setAttribute('visibility', semitonos < -3 || semitonos > 9 ? 'hidden' : 'visible');
  punto.setAttribute('transform', `translate(${posicion(svg.clientWidth || 600, semitonos)},${alturaCuerda(objetivo.cuerda) + Number(svg.dataset.punto)})`);
  punto.firstChild.setAttribute('fill', afinado ? BIEN : MAL);
}

const ANCHOS = [[4, 72], [2, 58], [1, 46], [0.5, 36], [0, 31]]; // espacio según la duración
const SILENCIOS = [[1, '\u{1D13D}', 8], [0.5, '\u{1D13E}', 14], [0, '\u{1D13F}', 14]];
const segun = (tabla, dura) => tabla.find(([minimo]) => dura >= minimo - 1e-6);
const CLAVES = { '#': ['♯', { F: 8, C: 5, G: 9, D: 6 }], b: ['♭', { B: 4, E: 7, A: 3 }] }; // altura de cada signo
const SIGNO = { '-1': '♭', 0: '♮', 1: '♯' };
const MUSICA = { 'font-family': '"Noto Music",serif', fill: 'currentColor' };

/** Signo que hay que escribir ante cada nota: solo si cambia lo que ya dicen la armadura o el compás. */
function alteraciones(elementos, armadura) {
  const deClave = Object.fromEntries([...armadura.matchAll(/([A-G])([#b])/g)].map(([, l, s]) => ['CDEFGAB'.indexOf(l), s === '#' ? 1 : -1]));
  let compas = null, vigentes = {};
  return elementos.map(e => {
    if (e.compas === undefined || e.compas !== compas) { compas = e.compas; vigentes = {}; }
    if (e.silencio || e.sigue) return [];
    return juntas(e).map(n => {
      const grado = gradoDe(n), signo = alteracionDe(n), habia = vigentes[grado] ?? deClave[(grado + 30) % 7] ?? 0;
      if (signo === habia) return '';
      vigentes[grado] = signo;
      return SIGNO[signo];
    });
  });
}

/** Junta por barras las notas cortas que comparten tiempo. @returns listas de índices */
function gruposDeBarra(elementos, pieza) {
  const grupos = new Map(), inicioDe = new Map();
  for (const e of elementos) if (!inicioDe.has(e.compas)) inicioDe.set(e.compas, e.inicio);
  const primeros = new Set(pieza.partes.map(p => p.inicio));
  elementos.forEach((n, i) => {
    if (n.silencio || n.dura >= 1) return;
    const inicio = inicioDe.get(n.compas), falta = pieza.anacrusa && primeros.has(inicio) ? pieza.porCompas - pieza.anacrusa : 0;
    const clave = `${n.compas}-${Math.floor((n.inicio - inicio + falta) / (pieza.abajo === 8 ? 1.5 : 1) + 1e-6)}`;
    grupos.set(clave, [...(grupos.get(clave) || []), i]);
  });
  return [...grupos.values()].filter(g => g.length > 1);
}

const MARCAS = new Map([[true, ['#1f7a4b', '']], [false, ['#9b7f80', '']], ['tarde', ['#a04a00', '▶']], ['pronto', ['#a04a00', '◀']], ['falta', ['#b3261e', '✕']]]);

const dibujos = new WeakMap(); // lo que ya está dibujado en cada svg

/**
 * @param pieza ejercicio del libro con compases, o null para una lista de notas sin ritmo
 * @param marcas por nota: true si quedó bien, false si se saltó; en una pasada a tempo también 'tarde', 'pronto' o 'falta'
 */
export function dibujarPentagrama(svg, notas, actual, marcas, pieza = null) {
  const caja = svg.parentElement, ancho = caja.clientWidth || 300;
  let d = dibujos.get(svg);
  if (d?.notas !== notas || d.pieza !== pieza || d.ancho !== ancho) {
    d = { ...trazar(svg, notas, pieza, ancho), notas, pieza, ancho };
    dibujos.set(svg, d);
  }
  d.grupos.forEach((g, k) => {
    const [color, signo] = MARCAS.get(marcas[k]) || [TINTA, ''];
    g.style.color = color;
    if (d.signos[k].textContent !== signo) d.signos[k].textContent = signo;
  });
  const x = d.xs[actual];
  d.cursor.setAttribute('visibility', x === undefined ? 'hidden' : 'visible');
  if (x !== undefined) d.cursor.setAttribute('x', x - 19);
  caja.scrollLeft = Math.max(0, (x ?? d.fin) - ancho / 2);
}

function trazar(svg, notas, pieza, anchoCaja) {
  const elementos = pieza ? pieza.alumno : notas, armadura = pieza?.armadura || '';
  const dobles = notas.some(n => n.notas), base = pieza ? 104 : 94, alto = dobles ? 198 : pieza ? 182 : 164;
  const signos = alteraciones(elementos, armadura);

  // Posición de cada nota y de cada barra de compás
  const xs = [], barras = [], claves = [...armadura.matchAll(/([A-G])([#b])/g)];
  let x = (pieza ? 104 : 74) + claves.length * 11;
  elementos.forEach((e, i) => {
    const antes = elementos[i - 1];
    if (antes && e.compas !== antes.compas) {
      const nuevaParte = e.parte !== antes.parte;
      barras.push({ x: x - 15 + (nuevaParte ? 6 : 0), nuevaParte, numero: pieza.numeros[e.compas] });
      x += nuevaParte ? 34 : 14;
    }
    if (signos[i].some(Boolean)) x += e.dura < 1 || !pieza ? 9 : 4;
    xs.push(x);
    const segunda = e.notas && gradoDe(e.notas[1]) - gradoDe(e.notas[0]) === 1;
    x += (pieza ? segun(ANCHOS, e.dura)[1] : 46) + (segunda ? 9 : 0) + (e.dura % 0.5 === 0.25 && e.dura > 0.5 ? 6 : 0);
  });
  const fin = x, ancho = Math.max(anchoCaja, fin + 12);
  svg.replaceChildren();
  svg.setAttribute('width', ancho);
  svg.setAttribute('height', alto);
  svg.style.color = TINTA;
  const cursor = el('rect', { y: 4, width: 38, height: alto - 8, rx: 8, fill: MADERA }, svg);

  const derecha = pieza ? fin : ancho - 8;
  for (let i = 0; i < 5; i++) el('line', { x1: 8, x2: derecha, y1: base - i * 10, y2: base - i * 10, stroke: '#9b7f80' }, svg);
  el('text', { x: 14, y: base - 9, 'font-size': 40, ...MUSICA }, svg, '\u{1D11E}');
  claves.forEach(([, letra, s], i) => el('text', { x: 46 + i * 11, y: base - CLAVES[s][1][letra] * 5 + 6, 'font-size': 23, 'font-weight': 700, fill: TINTA }, svg, CLAVES[s][0]));
  if (pieza) dibujarBarras(svg, pieza, barras, elementos, xs, fin, base, 62 + claves.length * 11);

  const yDe = n => base - gradoDe(n) * 5;
  const plicas = new Map(); // índice → { lado, punta }
  for (const g of pieza ? gruposDeBarra(elementos, pieza) : []) {
    const ys = g.flatMap(i => juntas(elementos[i]).map(yDe));
    const lado = ys.reduce((a, b) => a + b) / ys.length > base - 20 ? 1 : -1, cortas = g.some(i => elementos[i].dura < 0.3);
    const largo = cortas ? 35 : 30, punta = lado > 0 ? Math.min(...ys) - largo : Math.max(...ys) + largo;
    for (const i of g) plicas.set(i, { lado, punta });
    const viga = (x1, x2, nivel) => el('rect', { x: x1 + lado * 6.4 - 0.8, y: punta + lado * nivel * 8 - (lado > 0 ? 0 : 5), width: x2 - x1 + 1.6, height: 5, fill: TINTA }, svg);
    viga(xs[g[0]], xs[g.at(-1)], 0);
    // Segunda barra: une las semicorcheas seguidas; si hay una sola, queda un trozo hacia su vecina.
    for (let a = 0; a < g.length; a++) {
      if (elementos[g[a]].dura >= 0.3) continue;
      let z = a;
      while (z + 1 < g.length && elementos[g[z + 1]].dura < 0.3) z++;
      const [x1, x2] = [xs[g[a]], xs[g[z]]];
      if (z > a) viga(x1, x2, 1);
      else if (a > 0) viga(x1 - 11, x1, 1);
      else viga(x1, x1 + 11, 1);
      a = z;
    }
    if (elementos[g[0]].tresillo) {
      el('text', { x: (xs[g[0]] + xs[g.at(-1)]) / 2 + lado * 6, y: lado > 0 ? punta - 5 : punta + 14, 'text-anchor': 'middle', 'font-size': 14, 'font-style': 'italic', 'font-weight': 700, 'font-family': 'Georgia,serif', fill: TINTA }, svg, '3');
    }
  }

  const grupos = notas.map(() => el('g', {}, svg)), xsNotas = [];
  const arco = (a, z, y1, y2, control) => el('path', { d: `M${a} ${y1} Q${(a + z) / 2} ${control} ${z} ${y2}`, fill: 'none', stroke: TINTA, 'stroke-width': 1.7 }, svg);
  let ligada = null, previa = null;
  elementos.forEach((n, i) => {
    const x = xs[i];
    if (n.silencio) {
      const solo = elementos[i - 1]?.compas !== n.compas && elementos[i + 1]?.compas !== n.compas && n.dura === pieza.porCompas;
      // La redonda cuelga de la cuarta línea y la blanca se apoya en la tercera; las demás son signos de la fuente.
      if (solo || n.dura >= 2) el('rect', { x: x - 7, y: base - (solo || n.dura >= 4 ? 30 : 25), width: 14, height: 5, fill: TINTA }, svg);
      else {
        const [, signo, sube] = segun(SILENCIOS, n.dura);
        el('text', { x, y: base - sube, 'text-anchor': 'middle', 'font-size': 36, ...MUSICA }, svg, signo);
      }
      if (!solo && n.dura % 0.5 === 0.25 && n.dura > 0.5) el('circle', { cx: x + 11, cy: base - 25, r: 2.2, fill: TINTA }, svg);
      return;
    }
    const k = pieza ? n.turno : i, g = grupos[k];
    xsNotas[k] ??= x;
    const cabezas = juntas(n), grados = cabezas.map(gradoDe), ys = cabezas.map(yDe), dura = pieza ? n.dura : 1;
    const { lado, punta } = plicas.get(i) || { lado: grados[0] + grados.at(-1) < 8 ? 1 : -1 }; // hacia arriba en la mitad baja
    const segunda = grados.length > 1 && grados[1] - grados[0] === 1, xp = x + lado * 6.4;
    const hueca = dura >= 2, puntillo = [0.75, 1.5, 3].includes(dura);

    cabezas.forEach((c, j) => {
      // En una segunda, las cabezas van a los dos lados de la plica.
      const cx = segunda && (lado > 0 ? j === 1 : j === 0) ? x + lado * 12.6 : x, y = ys[j];
      const adicional = p => el('line', { x1: cx - 12, x2: cx + 12, y1: base - p * 5, y2: base - p * 5, stroke: 'currentColor' }, g);
      for (let p = -2; p >= grados[j]; p -= 2) adicional(p);
      for (let p = 10; p <= grados[j]; p += 2) adicional(p);
      if (signos[i][j]) el('text', { x: x - (segunda && lado < 0 ? 34 : 21), y: y + 6, 'font-size': 20, 'font-weight': 700, fill: 'currentColor' }, g, signos[i][j]);
      el('ellipse', { cx, cy: y, rx: hueca ? 6.4 : 7, ry: hueca ? 4.2 : 5, fill: hueca ? 'none' : 'currentColor', stroke: 'currentColor', 'stroke-width': hueca ? 2 : 0, transform: `rotate(-18 ${cx} ${y})` }, g);
      if (puntillo) el('circle', { cx: x + (segunda && lado > 0 ? 25 : 13), cy: grados[j] % 2 ? y : y - 5, r: 2.2, fill: 'currentColor' }, g);
    });

    const alta = Math.min(...ys), baja = Math.max(...ys), extremo = punta ?? (lado > 0 ? alta - 32 : baja + 32);
    if (dura < 4) el('line', { x1: xp, x2: xp, y1: lado > 0 ? baja : alta, y2: extremo, stroke: 'currentColor', 'stroke-width': 1.6 }, g);
    if (dura < 1 && punta === undefined) for (let f = 0; f < (dura < 0.3 ? 2 : 1); f++) {
      el('path', { d: `M${xp} ${extremo + f * lado * 8} q1 ${lado * 9} 8 ${lado * 13} q3 ${lado * 5} 0 ${lado * 10}`, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, g);
    }

    // Marcas del libro: staccato junto a la cabeza; acento y dirección del arco, encima
    if (n.marca?.includes('!')) el('circle', { cx: x, cy: lado > 0 ? baja + 12 : alta - 12, r: 2, fill: 'currentColor' }, g);
    const cielo = Math.min(lado > 0 ? extremo : alta, base - 40) - (n.abre && lado < 0 ? 19 : 8);
    if (n.marca?.includes('>')) el('path', { d: `M${x - 6} ${cielo - 8} L${x + 6} ${cielo - 4} L${x - 6} ${cielo}`, fill: 'none', stroke: TINTA, 'stroke-width': 1.6 }, svg);
    if (n.arco) {
      const y = Math.max(16, cielo - (n.marca?.includes('>') ? 10 : 1));
      el('path', { d: n.arco === 'U' ? `M${x - 5} ${y} V${y - 9} H${x + 5} V${y}` : `M${x - 5} ${y - 11} L${x} ${y} L${x + 5} ${y - 11}`, fill: 'none', stroke: TINTA, 'stroke-width': n.arco === 'U' ? 2.4 : 1.8 }, svg);
    }

    const staccato = n.marca?.includes('!') ? 9 : 0;
    const punto = { x, arriba: lado > 0 ? extremo : alta - 5 - staccato, abajo: lado > 0 ? baja + 5 + staccato : extremo, lado };
    if (n.sigue && previa) {
      // Ligadura de prolongación: de cabeza a cabeza, por el lado contrario a la plica
      const abajo = lado > 0, s = abajo ? 1 : -1, y = (abajo ? baja : alta) + s * 7;
      arco(previa.x + 5, x - 5, y, y, y + s * 12);
    }
    previa = punto;
    if (n.abre) ligada = [];
    ligada?.push(punto);
    if (n.cierra && ligada) {
      const abajo = ligada.every(p => p.lado > 0), a = ligada[0], z = ligada.at(-1);
      const signo = abajo ? 1 : -1, borde = p => abajo ? p.abajo + 5 : p.arriba - 5;
      const [y1, y2] = [borde(a), borde(z)], extrema = Math[abajo ? 'max' : 'min'];
      // El control se aleja lo necesario para que la curva pase por fuera de las notas del medio.
      const medio = ligada.slice(1, -1).map(p => {
        const t = (p.x - a.x) / (z.x - a.x);
        return (borde(p) - (1 - t) ** 2 * y1 - t ** 2 * y2) / (2 * t * (1 - t));
      });
      arco(a.x, z.x, y1, y2, extrema(extrema(y1, y2) + signo * 12, ...medio));
      ligada = null;
    }
    // Corchete de semitono: el libro lo marca hasta el n.º 24.
    if (pieza?.numero < 25 && elementos[i + 1]?.midi === n.midi + 1) {
      el('path', { d: `M${x} 26 V18 H${xs[i + 1]} V26`, fill: 'none', stroke: TINTA, 'stroke-width': 1.4 }, svg);
    }
    if (!n.sigue) cabezas.toReversed().forEach((c, j) => {
      el('text', { x, y: alto - (pieza ? 18 : 14) - (cabezas.length - 1 - j) * 16, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: 'currentColor' }, g, c.dedo);
    });
  });
  const marcasDebajo = grupos.map((g, k) => el('text', { x: xsNotas[k], y: alto - 3, 'text-anchor': 'middle', 'font-size': 10, fill: 'currentColor' }, g, ''));
  return { grupos, signos: marcasDebajo, xs: xsNotas, fin, cursor };
}

/** Compás, barras, repeticiones y casillas. */
function dibujarBarras(svg, pieza, barras, elementos, xs, fin, base, xCompas) {
  const cifra = { x: xCompas, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, 'font-family': 'Georgia,serif', fill: TINTA };
  el('text', { y: base - 21, ...cifra }, svg, pieza.arriba);
  el('text', { y: base - 1, ...cifra }, svg, pieza.abajo);
  const barra = (x, grosor = 1.4) => el('line', { x1: x, x2: x, y1: base, y2: base - 40, stroke: TINTA, 'stroke-width': grosor }, svg);
  const puntos = x => { for (const y of [base - 15, base - 25]) el('circle', { cx: x, cy: y, r: 2.2, fill: TINTA }, svg); };
  const siempre = pieza.repite === true;
  let previo = pieza.numeros[0];
  for (const b of barras) {
    barra(b.x);
    if (b.numero > 1 && b.numero !== previo) el('text', { x: b.x + (b.nuevaParte ? 6 : 0), y: base - 45, 'text-anchor': 'middle', 'font-size': 11, fill: '#7d6365' }, svg, b.numero);
    previo = b.numero;
    if (!b.nuevaParte) continue;
    barra(b.x + 5, pieza.repite ? 4 : 1.4);
    if (pieza.repite) puntos(b.x - 7);
    if (siempre) { barra(b.x + 10); puntos(b.x + 17); }
  }
  barra(fin - 7);
  barra(fin - 2, 4);
  if (siempre) puntos(fin - 13);
  if (pieza.repite === 'casilla') {
    const corte = barras.find(b => b.nuevaParte), i = barras.indexOf(corte);
    for (const [n, a, z] of [['1.', barras[i - 1].x + 3, corte.x], ['2.', corte.x + 9, barras[i + 1].x - 3]]) {
      el('path', { d: `M${a} 34 V20 H${z}`, fill: 'none', stroke: TINTA, 'stroke-width': 1.5 }, svg);
      el('text', { x: a + 5, y: 34, 'font-size': 14, 'font-weight': 700, fill: TINTA }, svg, n);
    }
  }
}
