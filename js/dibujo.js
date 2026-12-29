// Dibujos SVG: el diapasón y el pentagrama.
import { CUERDAS, frecuencia, gradoPentagrama, nombreNota, semitonosDe } from './notas.js';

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

const CEJILLA = 74, SEMITONOS_VISIBLES = 8;
const fraccion = semitonos => 1 - 2 ** (-semitonos / 12); // parte de la cuerda que se acorta
const alturaCuerda = i => 210 - i * 50;
const posicion = (ancho, semitonos) =>
  CEJILLA + (ancho - CEJILLA - 16) * fraccion(Math.max(-0.2, Math.min(semitonos, SEMITONOS_VISIBLES))) / fraccion(SEMITONOS_VISIBLES);

/**
 * El violín visto por quien lo toca, con la voluta a la izquierda.
 * @param dedos notas cuyas posiciones se marcan
 */
export function dibujarDiapason(svg, { objetivo, dedos, alTocarCuerda }) {
  const w = svg.clientWidth || 600, h = 250;
  svg.replaceChildren();
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const defs = el('defs', {}, svg);
  degradado(defs, 'ebano', [['0', '#4a3d3c'], ['.18', '#2a2122'], ['1', '#120c0e']]);
  degradado(defs, 'arce', [['0', '#f0b56e'], ['1', '#a4511f']]);
  el('path', { d: `M0 34 L${CEJILLA} 22 L${w} 14 V236 L${CEJILLA} 228 L0 216Z`, fill: 'url(#arce)' }, svg);
  el('path', { d: `M${CEJILLA} 28 L${w} 20 V230 L${CEJILLA} 222Z`, fill: 'url(#ebano)' }, svg);
  el('rect', { x: CEJILLA - 9, y: 24, width: 10, height: 202, rx: 3, fill: '#fff3df' }, svg);

  CUERDAS.forEach((c, i) => {
    const y = alturaCuerda(i), activa = objetivo?.cuerda === i;
    el('line', { x1: 44, y1: y, x2: w, y2: y - (i - 1.5) * 2, stroke: activa ? CLARO : '#b9a9a2', 'stroke-width': 4.2 - i * 0.9 }, svg);

    const boton = el('g', { tabindex: 0, role: 'button', 'aria-label': `Oír la cuerda ${c.nombre.toLowerCase()}`, style: 'cursor:pointer' }, svg);
    el('circle', { cx: 28, cy: y, r: 22, fill: activa ? MADERA : '#2a1013', stroke: '#2a1013' }, boton);
    el('text', { x: 28, y: y + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: activa ? TINTA : CLARO }, boton, c.nombre);
    boton.onclick = () => alTocarCuerda(i);
    boton.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alTocarCuerda(i); }
    };

    for (const n of dedos.filter(n => n.cuerda === i && n.dedo)) {
      const x = posicion(w, semitonosDe(n)), este = activa && objetivo.midi === n.midi, dedo = n.dedo;
      el('circle', { cx: x, cy: y, r: este ? 19 : 12, fill: este ? MADERA : 'none', stroke: este ? CLARO : '#94807b', 'stroke-width': este ? 3 : 1.5 }, svg);
      el('text', { x, y: y + 5, 'text-anchor': 'middle', 'font-size': este ? 17 : 13, 'font-weight': 700, fill: este ? TINTA : '#d5c3bc' }, svg, dedo);
    }
  });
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
  punto.setAttribute('transform', `translate(${posicion(svg.clientWidth || 600, semitonos)},${alturaCuerda(objetivo.cuerda) - 27})`);
  punto.firstChild.setAttribute('fill', afinado ? BIEN : MAL);
}

const ANCHOS = [[4, 72], [2, 58], [1, 46], [0, 36]]; // espacio según la duración
const SILENCIOS = [[4, '\u{1D13B}', 29], [2, '\u{1D13C}', 5], [1, '\u{1D13D}', 8], [0, '\u{1D13E}', 14]];
const segun = (tabla, dura) => tabla.find(([minimo]) => dura >= minimo);

/**
 * @param pieza ejercicio del libro con compases, o null para una lista de notas sin ritmo
 * @param marcas por nota: true si quedó afinada, false si se saltó
 */
export function dibujarPentagrama(svg, notas, actual, marcas, pieza = null) {
  const caja = svg.parentElement, base = 94, alto = 164;
  const elementos = pieza ? pieza.alumno : notas;

  // Posición de cada nota y de cada barra
  const xs = [], barras = [];
  let x = pieza ? 104 : 74;
  elementos.forEach((e, i) => {
    const antes = elementos[i - 1];
    if (antes && e.compas !== antes.compas) {
      const nuevaParte = e.parte !== antes.parte;
      barras.push({ x: x - 15 + (nuevaParte ? 6 : 0), nuevaParte });
      x += nuevaParte ? 34 : 14;
    }
    xs.push(x);
    x += pieza ? segun(ANCHOS, e.dura)[1] : 46;
  });
  const fin = x;
  const ancho = Math.max(caja.clientWidth || 300, fin + 12);
  svg.replaceChildren();
  svg.setAttribute('width', ancho);
  svg.setAttribute('height', alto);

  const derecha = pieza ? fin : ancho - 8;
  for (let i = 0; i < 5; i++) el('line', { x1: 8, x2: derecha, y1: base - i * 10, y2: base - i * 10, stroke: '#9b7f80' }, svg);
  const musica = { 'font-family': '"Noto Music",serif', fill: TINTA };
  el('text', { x: 14, y: base - 9, 'font-size': 40, ...musica }, svg, '\u{1D11E}');
  if (pieza) {
    const cifra = { x: 62, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, 'font-family': 'Georgia,serif', fill: TINTA };
    el('text', { y: base - 21, ...cifra }, svg, pieza.arriba);
    el('text', { y: base - 1, ...cifra }, svg, pieza.abajo);
    const barra = (x, grosor = 1.4) => el('line', { x1: x, x2: x, y1: base, y2: base - 40, stroke: TINTA, 'stroke-width': grosor }, svg);
    const puntos = x => { if (pieza.repite) for (const y of [base - 15, base - 25]) el('circle', { cx: x, cy: y, r: 2.2, fill: TINTA }, svg); };
    for (const b of barras) {
      barra(b.x);
      if (!b.nuevaParte) continue;
      barra(b.x + 5, pieza.repite ? 4 : 1.4);
      puntos(b.x - 7);
      if (pieza.repite) { barra(b.x + 10); puntos(b.x + 17); }
    }
    barra(fin - 7);
    barra(fin - 2, 4);
    puntos(fin - 13);
  }

  // Corcheas unidas por una barra: las que comparten tiempo.
  const grupos = new Map();
  if (pieza) elementos.forEach((n, i) => {
    if (n.silencio || n.dura !== 0.5) return;
    const enCompas = n.inicio - pieza.partes[n.parte].inicio - pieza.anacrusa;
    const clave = Math.floor(enCompas / (pieza.abajo === 8 ? 1.5 : 1) + 1e-6) + '-' + n.parte;
    grupos.set(clave, [...(grupos.get(clave) || []), i]);
  });
  const yDe = n => base - gradoPentagrama(n.midi) * 5;
  const plicas = new Map(); // índice → { lado, punta }
  for (const g of grupos.values()) {
    if (g.length < 2) continue;
    const ys = g.map(i => yDe(elementos[i]));
    const lado = ys.reduce((a, b) => a + b) / g.length > base - 20 ? 1 : -1;
    const punta = lado > 0 ? Math.min(...ys) - 30 : Math.max(...ys) + 30;
    for (const i of g) plicas.set(i, { lado, punta });
    el('rect', { x: xs[g[0]] + lado * 6.4 - 0.8, y: punta - (lado > 0 ? 0 : 5), width: xs[g.at(-1)] - xs[g[0]] + 1.6, height: 5, fill: TINTA }, svg);
  }

  let xActual = xs[0], k = -1, ligada = null;
  elementos.forEach((n, i) => {
    const x = xs[i];
    if (n.silencio) {
      const [, signo, sube] = segun(SILENCIOS, n.dura);
      return el('text', { x, y: base - sube, 'text-anchor': 'middle', 'font-size': 36, ...musica }, svg, signo);
    }
    k++;
    const grado = gradoPentagrama(n.midi), y = yDe(n), dura = pieza ? n.dura : 1;
    const color = marcas[k] === true ? '#1f7a4b' : marcas[k] === false ? '#9b7f80' : TINTA;
    if (k === actual) {
      xActual = x;
      svg.insertBefore(el('rect', { x: x - 19, y: 4, width: 38, height: alto - 8, rx: 8, fill: MADERA }, svg), svg.firstChild);
    }
    const adicional = g => el('line', { x1: x - 12, x2: x + 12, y1: base - g * 5, y2: base - g * 5, stroke: TINTA }, svg);
    for (let g = -2; g >= grado; g -= 2) adicional(g);
    for (let g = 10; g <= grado; g += 2) adicional(g);
    if (nombreNota(n.midi).includes('♯')) el('text', { x: x - 20, y: y + 6, 'font-size': 17, fill: color }, svg, '♯');
    const hueca = dura >= 2;
    el('ellipse', { cx: x, cy: y, rx: hueca ? 6.4 : 7, ry: hueca ? 4.2 : 5, fill: hueca ? 'none' : color, stroke: color, 'stroke-width': hueca ? 2 : 0, transform: `rotate(-18 ${x} ${y})` }, svg);
    if ([0.75, 1.5, 3].includes(dura)) el('circle', { cx: x + 13, cy: grado % 2 ? y : y - 5, r: 2.2, fill: color }, svg); // puntillo

    const { lado, punta } = plicas.get(i) || { lado: grado < 4 ? 1 : -1 }; // hacia arriba en la mitad baja
    const extremo = punta ?? y - lado * 32, xp = x + lado * 6.4;
    if (dura < 4) el('line', { x1: xp, x2: xp, y1: y, y2: extremo, stroke: color, 'stroke-width': 1.6 }, svg);
    if (dura === 0.5 && punta === undefined) {
      el('path', { d: `M${xp} ${extremo} q1 ${lado * 9} 8 ${lado * 13} q3 ${lado * 5} 0 ${lado * 10}`, fill: 'none', stroke: color, 'stroke-width': 2 }, svg);
    }

    if (n.abre) ligada = [];
    ligada?.push({ x, arriba: lado > 0 ? extremo : y - 5, abajo: lado > 0 ? y + 5 : extremo, lado });
    if (n.cierra && ligada) {
      const abajo = ligada.every(p => p.lado > 0), [a, z] = [ligada[0], ligada.at(-1)];
      const signo = abajo ? 1 : -1, borde = p => abajo ? p.abajo + 5 : p.arriba - 5;
      const cima = Math[abajo ? 'max' : 'min'](...ligada.map(borde)) + signo * 9;
      el('path', { d: `M${a.x} ${borde(a)} Q${(a.x + z.x) / 2} ${cima + signo * 3} ${z.x} ${borde(z)}`, fill: 'none', stroke: TINTA, 'stroke-width': 1.7 }, svg);
      ligada = null;
    }
    // Corchete de semitono: el libro lo marca hasta el n.º 24.
    if (pieza?.numero < 25 && elementos[i + 1]?.midi === n.midi + 1) {
      el('path', { d: `M${x} 26 V18 H${xs[i + 1]} V26`, fill: 'none', stroke: TINTA, 'stroke-width': 1.4 }, svg);
    }
    el('text', { x, y: alto - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: color }, svg, n.dedo);
  });
  if (actual >= notas.length) xActual = fin;
  caja.scrollLeft = Math.max(0, xActual - caja.clientWidth / 2);
}
