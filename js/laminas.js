// Ilustraciones de las clases.
import { GUIAS, distancia } from './guias.js';

const texto = (x, y, t, ancla = 'middle') => `<text x="${x}" y="${y}" text-anchor="${ancla}">${t}</text>`;

// Distancia real de cada semitono a la cejilla, a escala.
const enCuerda = semitonos => 62 + 800 * (1 - 2 ** (-semitonos / 12));

/** Diapasón del violín (sin trastes): la mano en primera posición, sin sostenidos ni bemoles, hasta el dedo indicado. */
const POSICIONES = [
  ['Mi', [[1, 'Fa'], [3, 'Sol'], [5, 'La'], [7, 'Si']]],
  ['La', [[2, 'Si'], [3, 'Do'], [5, 'Re'], [7, 'Mi']]],
  ['Re', [[2, 'Mi'], [3, 'Fa'], [5, 'Sol'], [7, 'La']]],
  ['Sol', [[2, 'La'], [4, 'Si'], [5, 'Do'], [7, 'Re']]],
];
const mano = (hasta, alt, posiciones = POSICIONES, resaltado = (nota, dedo) => dedo === hasta) => ({
  alt,
  svg: `<svg viewBox="0 0 360 246">
    <path d="M52 8 H360 V222 H52Z" fill="#1a1012"/><rect x="46" y="4" width="9" height="222" rx="3" fill="#fff3df"/>
    ${posiciones.map(([c, dedos], i) => {
      const y = 42 + i * 52;
      return `<path d="M46 ${y} H360" stroke="#d9d2cf" stroke-width="${1.4 + i * 0.7}"/>${texto(20, y + 5, c)}` +
        dedos.slice(0, hasta).map(([s, n], d) => {
          const x = enCuerda(s), nuevo = resaltado(n, d + 1);
          return `<circle cx="${x}" cy="${y}" r="13" fill="${nuevo ? '#f3c88c' : '#1a1012'}" stroke="#f3c88c" stroke-width="1.5"/>
            <text x="${x}" y="${y + 5}" text-anchor="middle"${nuevo ? ' style="fill:#2c0a14"' : ''}>${d + 1}</text>${texto(x, y - 18, n)}`;
        }).join('');
    }).join('')}
    ${texto(50, 242, 'Cejilla')}${texto(356, 242, 'hacia el puente →', 'end')}
  </svg>`,
});

/** La mano en una tonalidad: mueve las notas alteradas y las resalta. `cambios` es, por ejemplo, { Fa: '♯' }. */
const manoEn = (tonalidad, cambios, alt) => mano(4, `La mano en ${tonalidad}. ${alt}`,
  POSICIONES.map(([c, dedos]) => [c, dedos.map(([s, n]) => cambios[n] ? [s + (cambios[n] === '♯' ? 1 : -1), n + cambios[n]] : [s, n])]),
  nota => /[♯♭]/.test(nota));

/** Grupo de notas cortas unidas por barras. */
const grupo = (x, notas, vigas, nombre, vale, extra = '', separa = 20) => {
  const xs = Array.from({ length: notas }, (_, i) => x + (i - (notas - 1) / 2) * separa);
  return xs.map(a => `<ellipse cx="${a}" cy="70" rx="7.500" ry="5.500" fill="#fff1e6" transform="rotate(-18 ${a} 70)"/><path d="M${a + 7} 68 V30" stroke="#fff1e6" stroke-width="2"/>`).join('') +
    vigas.map(([a, z, y]) => `<path d="M${xs[a] + 6 + (a === z ? -11 : 0)} ${y} H${xs[z] + 8}" stroke="#fff1e6" stroke-width="5"/>`).join('') +
    extra + texto(x, 104, nombre) + texto(x, 124, vale);
};
const signo = (x, s, nombre, efecto) => `<text x="${x}" y="72" text-anchor="middle" style="font-size:54px">${s}</text>${texto(x, 104, nombre)}${texto(x, 124, efecto)}`;

const figura = (x, tipo, nombre, vale) => {
  const hueca = tipo !== 'llena' && tipo !== 'corchea';
  return `<ellipse cx="${x}" cy="70" rx="9" ry="6.500" fill="${hueca ? 'none' : '#fff1e6'}" stroke="#fff1e6" stroke-width="2.500" transform="rotate(-18 ${x} 70)"/>` +
    (tipo === 'redonda' ? '' : `<path d="M${x + 9} 68 V26" stroke="#fff1e6" stroke-width="2.500"/>`) +
    (tipo === 'corchea' ? `<path d="M${x + 9} 27 q2 12 11 17 q4 7 0 14" fill="none" stroke="#fff1e6" stroke-width="2.500"/>` : '') +
    texto(x, 104, nombre) + texto(x, 124, vale);
};

/** Las cuatro cintas con su distancia a la cejilla, a escala. @param largo milímetros de la cejilla al puente */
export const laminaGuias = largo => {
  const x = mm => 40 + (mm / distancia(largo, 9.6)) * 312, marcas = GUIAS.map(s => distancia(largo, s));
  return `<svg viewBox="0 0 360 236">
    <path d="M40 26 L356 20 V128 L40 122Z" fill="#1a1012"/><rect x="31" y="22" width="10" height="104" rx="3" fill="#fff3df"/>
    ${[0, 1, 2, 3].map(i => `<path d="M31 ${41 + i * 22} H356" stroke="#d9d2cf" stroke-width="${1.4 + i * 0.7}"/>`).join('')}
    ${marcas.map((mm, i) => `<path d="M${x(mm)} 21 V127" stroke="#f3c88c" stroke-width="7" opacity=".9"/><circle cx="${x(mm)}" cy="85" r="11" fill="#f3c88c"/>
      <text x="${x(mm)}" y="90" text-anchor="middle" style="fill:#2c0a14">${i + 1}</text>
      <path d="M41 ${148 + i * 22} H${x(mm)}" stroke="#f3c88c" stroke-width="1.500"/><path d="M41 ${143 + i * 22} v10 M${x(mm)} ${143 + i * 22} v10" stroke="#f3c88c" stroke-width="1.500"/>
      ${texto(x(mm) + 6, 153 + i * 22, `${Math.round(mm)} mm`, 'start')}`).join('')}
    ${texto(4, 14, 'Cejilla', 'start')}${texto(356, 14, 'hacia el puente →', 'end')}
  </svg>`;
};

/** Corte del diapasón visto desde la voluta, con un dedo sobre la cuerda. */
const caida = (x0, dedo, una, nombre) => `<path d="M${x0 + 20} 122 Q${x0 + 80} 92 ${x0 + 140} 122 L${x0 + 128} 140 H${x0 + 32}Z" fill="#1a1012" stroke="#94807b"/>
  <path d="${dedo}" transform="translate(${x0} 0)" fill="none" stroke="#dfa27c" stroke-width="21" stroke-linecap="round"/>
  <path d="${una}" transform="translate(${x0} 0)" fill="none" stroke="#fbe3d3" stroke-width="5" stroke-linecap="round"/>
  ${[[44, 109], [68, 103], [92, 103], [116, 109]].map(([x, y]) => `<circle cx="${x0 + x}" cy="${y}" r="3.500" fill="#fff1e6"/>`).join('')}
  ${nombre.map((t, i) => texto(x0 + 85, 166 + i * 19, t)).join('')}`;

export const LAMINAS = {
  caida: {
    alt: 'A la izquierda, el dedo curvo cae sobre una sola cuerda con la punta. A la derecha, el dedo acostado toca dos cuerdas y apaga la vecina.',
    svg: `<svg viewBox="0 0 360 192">
      ${caida(0, 'M158 104 C164 40 104 14 93 88', 'M86 74 L84 88', ['Bien: curvo,', 'cae con la punta'])}
      ${caida(182, 'M158 100 C146 74 120 84 74 92', 'M69 84 L81 82', ['Mal: acostado,', 'roza la cuerda vecina'])}
    </svg>`,
  },
  dedo1: mano(1, 'Dónde va el primer dedo. En sol, re y la, a un tono de la cejilla. En mi, pegado a la cejilla.'),
  dedo2: mano(2, 'Dónde va el segundo dedo. En la y re, pegado al primero. En sol y mi, separado.'),
  dedo3: mano(3, 'Dónde va el tercer dedo. En sol, pegado al segundo. En las demás cuerdas, separado.'),
  dedo4: mano(4, 'Dónde va el cuarto dedo: separado del tercero en todas las cuerdas.'),
  figuras: {
    alt: 'Redonda, cuatro tiempos. Blanca, dos. Negra, uno. Corchea, medio.',
    svg: `<svg viewBox="0 0 360 140">${figura(45, 'redonda', 'Redonda', '4 tiempos')}${figura(135, 'blanca', 'Blanca', '2 tiempos')}${figura(225, 'llena', 'Negra', '1 tiempo')}${figura(315, 'corchea', 'Corchea', 'medio')}</svg>`,
  },
  silencios: {
    alt: 'Silencio de redonda, colgado de la línea: cuatro tiempos. De blanca, apoyado en la línea: dos. De negra: uno. De corchea: medio.',
    svg: `<svg viewBox="0 0 360 140">
      ${[45, 135].map(x => `<path d="M${x - 26} 54 H${x + 26}" stroke="#94807b" stroke-width="1.500"/>`).join('')}
      <rect x="34" y="54" width="22" height="9" fill="#fff1e6"/><rect x="124" y="45" width="22" height="9" fill="#fff1e6"/>
      <text x="225" y="76" text-anchor="middle" style="font:56px 'Noto Music',serif">\u{1D13D}</text><text x="315" y="70" text-anchor="middle" style="font:56px 'Noto Music',serif">\u{1D13E}</text>
      ${texto(45, 104, 'De redonda')}${texto(45, 124, '4 tiempos')}${texto(135, 104, 'De blanca')}${texto(135, 124, '2 tiempos')}
      ${texto(225, 104, 'De negra')}${texto(225, 124, '1 tiempo')}${texto(315, 104, 'De corchea')}${texto(315, 124, 'medio')}
    </svg>`,
  },
  rapidas: {
    alt: 'En un tiempo caben cuatro semicorcheas, tres corcheas de tresillo, o una corchea con puntillo y una semicorchea.',
    svg: `<svg viewBox="0 0 360 140">${grupo(62, 4, [[0, 3, 32], [0, 3, 41]], 'Semicorcheas', '4 en un tiempo')}
      ${grupo(182, 3, [[0, 2, 32]], 'Tresillo', '3 en un tiempo', `<text x="189" y="22" text-anchor="middle" style="font-style:italic">3</text>`)}
      ${grupo(298, 2, [[0, 1, 32], [1, 1, 41]], 'Con puntillo', 'larga y corta', '<circle cx="296" cy="67" r="2.500" fill="#fff1e6"/>', 30)}</svg>`,
  },
  signos: {
    alt: 'El sostenido sube medio tono, el bemol baja medio tono y el becuadro los anula.',
    svg: `<svg viewBox="0 0 360 140">${signo(60, '♯', 'Sostenido', 'sube medio tono')}${signo(180, '♭', 'Bemol', 'baja medio tono')}${signo(300, '♮', 'Becuadro', 'anula el signo')}</svg>`,
  },
  manoSol: manoEn('sol mayor', { Fa: '♯' }, 'Fa sostenido: segundo dedo separado en la cuerda re y primer dedo separado de la cejilla en mi.'),
  manoRe: manoEn('re mayor', { Fa: '♯', Do: '♯' }, 'Fa y do son sostenidos. En re y en la, el segundo dedo va pegado al tercero.'),
  manoLa: manoEn('la mayor', { Fa: '♯', Do: '♯', Sol: '♯' }, 'Fa, do y sol son sostenidos. El tercer dedo se estira en las cuerdas sol y re.'),
  manoFa: manoEn('fa mayor', { Si: '♭' }, 'Si es bemol: primer dedo pegado a la cejilla en la, segundo dedo pegado al primero en sol.'),
  manoSib: manoEn('si bemol mayor', { Si: '♭', Mi: '♭' }, 'Si y mi son bemoles: el primer dedo va pegado a la cejilla en re y en la.'),
  manoMib: manoEn('mi bemol mayor', { Si: '♭', Mi: '♭', La: '♭' }, 'Si, mi y la son bemoles. El cuarto dedo va pegado al tercero en re y en la.'),
  arco: {
    alt: 'El arco: punta, vara, cerdas, nuez y tornillo. Entre la vara y las cerdas cabe un lápiz.',
    svg: `<svg viewBox="0 0 360 150">
      <path d="M22 50 Q180 78 338 48" fill="none" stroke="#c0713a" stroke-width="7" stroke-linecap="round"/>
      <path d="M18 47 L30 46 L36 58 L34 96 L22 98Z" fill="#c0713a"/>
      <path d="M30 95 L296 95" stroke="#fff1e6" stroke-width="4"/>
      <path d="M284 57 L322 53 V92 Q322 98 314 98 H292 Q284 98 284 90Z" fill="#1a1012" stroke="#94807b"/>
      <circle cx="303" cy="77" r="6" fill="#fff1e6"/>
      <rect x="338" y="43" width="14" height="10" rx="2" fill="#d9d2cf"/>
      <circle cx="170" cy="80.500" r="11.500" fill="#f3c88c"/><circle cx="170" cy="80.500" r="3.500" fill="#2c0a14"/>
      ${texto(22, 32, 'Punta', 'start')}${texto(110, 46, 'Vara')}${texto(84, 118, 'Cerdas')}${texto(170, 118, 'Lápiz')}${texto(303, 118, 'Nuez')}${texto(354, 32, 'Tornillo', 'end')}
    </svg>`,
  },
  contacto: {
    alt: 'El arco cruza las cuerdas a medio camino entre el final del diapasón y el puente, paralelo al puente.',
    svg: `<svg viewBox="0 0 360 190">
      <rect width="360" height="190" rx="8" fill="#b5642b"/>
      <path d="M0 48 L112 42 V148 L0 142Z" fill="#1a1012"/>
      ${[0, 1, 2, 3].map(i => `<path d="M0 ${64 + i * 21} L360 ${58 + i * 25}" stroke="#e9e0dc" stroke-width="${1.3 + i * 0.6}"/>`).join('')}
      <rect x="284" y="40" width="11" height="112" rx="4" fill="#f6d9a8"/>
      <rect x="191" y="8" width="14" height="174" fill="#fff1e6"/><rect x="205" y="8" width="6" height="174" rx="3" fill="#5a2410"/>
      ${texto(56, 172, 'Diapasón')}${texto(180, 28, 'Arco', 'end')}${texto(289, 172, 'Puente')}
    </svg>`,
  },
};
