// Ilustraciones de las clases.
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
const mano = (hasta, alt) => ({
  alt,
  svg: `<svg viewBox="0 0 360 246">
    <path d="M52 8 H360 V222 H52Z" fill="#1a1012"/><rect x="46" y="4" width="9" height="222" rx="3" fill="#fff3df"/>
    ${POSICIONES.map(([c, dedos], i) => {
      const y = 42 + i * 52;
      return `<path d="M46 ${y} H360" stroke="#d9d2cf" stroke-width="${1.4 + i * 0.7}"/>${texto(20, y + 5, c)}` +
        dedos.slice(0, hasta).map(([s, n], d) => {
          const x = enCuerda(s), nuevo = d === hasta - 1;
          return `<circle cx="${x}" cy="${y}" r="13" fill="${nuevo ? '#f3c88c' : '#1a1012'}" stroke="#f3c88c" stroke-width="1.5"/>
            <text x="${x}" y="${y + 5}" text-anchor="middle"${nuevo ? ' style="fill:#2c0a14"' : ''}>${d + 1}</text>${texto(x, y - 18, n)}`;
        }).join('');
    }).join('')}
    ${texto(50, 242, 'Cejilla')}${texto(356, 242, 'hacia el puente →', 'end')}
  </svg>`,
});

const figura = (x, tipo, nombre, vale) => {
  const hueca = tipo !== 'llena' && tipo !== 'corchea';
  return `<ellipse cx="${x}" cy="70" rx="9" ry="6.500" fill="${hueca ? 'none' : '#fff1e6'}" stroke="#fff1e6" stroke-width="2.500" transform="rotate(-18 ${x} 70)"/>` +
    (tipo === 'redonda' ? '' : `<path d="M${x + 9} 68 V26" stroke="#fff1e6" stroke-width="2.500"/>`) +
    (tipo === 'corchea' ? `<path d="M${x + 9} 27 q2 12 11 17 q4 7 0 14" fill="none" stroke="#fff1e6" stroke-width="2.500"/>` : '') +
    texto(x, 104, nombre) + texto(x, 124, vale);
};

export const LAMINAS = {
  dedo1: mano(1, 'Dónde va el primer dedo. En sol, re y la, a un tono de la cejilla. En mi, pegado a la cejilla.'),
  dedo2: mano(2, 'Dónde va el segundo dedo. En la y re, pegado al primero. En sol y mi, separado.'),
  dedo3: mano(3, 'Dónde va el tercer dedo. En sol, pegado al segundo. En las demás cuerdas, separado.'),
  dedo4: mano(4, 'Dónde va el cuarto dedo: separado del tercero en todas las cuerdas.'),
  figuras: {
    alt: 'Redonda, cuatro tiempos. Blanca, dos. Negra, uno. Corchea, medio.',
    svg: `<svg viewBox="0 0 360 140">${figura(45, 'redonda', 'Redonda', '4 tiempos')}${figura(135, 'blanca', 'Blanca', '2 tiempos')}${figura(225, 'llena', 'Negra', '1 tiempo')}${figura(315, 'corchea', 'Corchea', 'medio')}</svg>`,
  },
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
