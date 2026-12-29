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

/**
 * @param pieza ejercicio del libro con compases, o null para una lista de notas sin ritmo
 * @param marcas por nota: true si quedó afinada, false si se saltó
 */
export function dibujarPentagrama(svg, notas, actual, marcas, pieza = null) {
  const caja = svg.parentElement, paso = 46, base = 94, alto = 164;
  const elementos = pieza ? pieza.alumno : notas;
  const inicio = pieza ? 104 : 74;
  const xs = elementos.map((e, i) => inicio + i * paso + (e.compas || 0) * 14);
  const fin = xs.at(-1) + 34;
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
    el('text', { y: base - 21, ...cifra }, svg, pieza.porCompas);
    el('text', { y: base - 1, ...cifra }, svg, 4);
    const barra = (x, grosor = 1.4) => el('line', { x1: x, x2: x, y1: base, y2: base - 40, stroke: TINTA, 'stroke-width': grosor }, svg);
    elementos.forEach((e, i) => { if (i && e.compas !== elementos[i - 1].compas) barra((xs[i] + xs[i - 1]) / 2); });
    barra(fin - 7);
    barra(fin - 2, 4);
    for (const y of [base - 15, base - 25]) el('circle', { cx: fin - 13, cy: y, r: 2.2, fill: TINTA }, svg); // repetición
  }

  let xActual = xs[0], k = -1;
  elementos.forEach((n, i) => {
    const x = xs[i];
    if (n.silencio) return el('text', { x, y: base - 8, 'text-anchor': 'middle', 'font-size': 36, ...musica }, svg, '\u{1D13D}');
    k++;
    const grado = gradoPentagrama(n.midi), y = base - grado * 5;
    const color = marcas[k] === true ? '#1f7a4b' : marcas[k] === false ? '#9b7f80' : TINTA;
    if (k === actual) {
      xActual = x;
      svg.insertBefore(el('rect', { x: x - 21, y: 4, width: 42, height: alto - 8, rx: 8, fill: MADERA }, svg), svg.firstChild);
    }
    const adicional = g => el('line', { x1: x - 12, x2: x + 12, y1: base - g * 5, y2: base - g * 5, stroke: TINTA }, svg);
    for (let g = -2; g >= grado; g -= 2) adicional(g);
    for (let g = 10; g <= grado; g += 2) adicional(g);
    if (nombreNota(n.midi).includes('♯')) el('text', { x: x - 20, y: y + 6, 'font-size': 17, fill: color }, svg, '♯');
    el('ellipse', { cx: x, cy: y, rx: 7, ry: 5, fill: color, transform: `rotate(-18 ${x} ${y})` }, svg);
    const lado = grado < 4 ? 1 : -1; // plica hacia arriba en la mitad baja
    el('line', { x1: x + lado * 6.4, x2: x + lado * 6.4, y1: y, y2: y - lado * 32, stroke: color, 'stroke-width': 1.6 }, svg);
    // Corchete del libro: la nota siguiente está a un semitono.
    if (pieza && elementos[i + 1]?.midi === n.midi + 1) {
      el('path', { d: `M${x} 30 V22 H${xs[i + 1]} V30`, fill: 'none', stroke: TINTA, 'stroke-width': 1.4 }, svg);
    }
    el('text', { x, y: alto - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: color }, svg, n.dedo);
  });
  if (actual >= notas.length) xActual = fin;
  caja.scrollLeft = Math.max(0, xActual - caja.clientWidth / 2);
}
