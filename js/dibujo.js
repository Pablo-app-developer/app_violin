// Dibujos SVG: el diapasón y el pentagrama.
import { CUERDAS, SEMITONOS, frecuencia, gradoPentagrama, nombreNota } from './notas.js';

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

/** El violín visto por quien lo toca, con la voluta a la izquierda. */
export function dibujarDiapason(svg, { objetivo, conDedos, alTocarCuerda }) {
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

    if (conDedos) for (const dedo of [1, 2, 3]) {
      const x = posicion(w, SEMITONOS[dedo]), este = activa && objetivo.dedo === dedo;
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

/** @param marcas por nota: true si quedó afinada, false si se saltó */
export function dibujarPentagrama(svg, notas, actual, marcas) {
  const caja = svg.parentElement, paso = 46, inicio = 74, base = 94, alto = 164;
  const ancho = Math.max(caja.clientWidth || 300, inicio + notas.length * paso);
  svg.replaceChildren();
  svg.setAttribute('width', ancho);
  svg.setAttribute('height', alto);
  for (let i = 0; i < 5; i++) el('line', { x1: 8, x2: ancho - 8, y1: base - i * 10, y2: base - i * 10, stroke: '#9b7f80' }, svg);
  el('text', { x: 14, y: base - 9, 'font-family': '"Noto Music",serif', 'font-size': 40, fill: TINTA }, svg, '\u{1D11E}');

  notas.forEach((n, i) => {
    const x = inicio + i * paso, grado = gradoPentagrama(n.midi), y = base - grado * 5;
    const color = marcas[i] === true ? '#1f7a4b' : marcas[i] === false ? '#9b7f80' : TINTA;
    if (i === actual) el('rect', { x: x - 21, y: 4, width: 42, height: alto - 8, rx: 8, fill: MADERA }, svg);
    const adicional = g => el('line', { x1: x - 12, x2: x + 12, y1: base - g * 5, y2: base - g * 5, stroke: TINTA }, svg);
    for (let g = -2; g >= grado; g -= 2) adicional(g);
    for (let g = 10; g <= grado; g += 2) adicional(g);
    if (nombreNota(n.midi).includes('♯')) el('text', { x: x - 20, y: y + 6, 'font-size': 17, fill: color }, svg, '♯');
    el('ellipse', { cx: x, cy: y, rx: 7, ry: 5, fill: color, transform: `rotate(-18 ${x} ${y})` }, svg);
    const lado = grado < 4 ? 1 : -1; // plica hacia arriba en la mitad baja
    el('line', { x1: x + lado * 6.4, x2: x + lado * 6.4, y1: y, y2: y - lado * 32, stroke: color, 'stroke-width': 1.6 }, svg);
    el('text', { x, y: alto - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: color }, svg, n.dedo);
  });
  caja.scrollLeft = Math.max(0, inicio + actual * paso - caja.clientWidth / 2);
}
