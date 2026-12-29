// Ilustraciones de las clases.
const texto = (x, y, t, ancla = 'middle') => `<text x="${x}" y="${y}" text-anchor="${ancla}">${t}</text>`;

// Distancia real de cada semitono a la cejilla, a escala.
const enCuerda = semitonos => 62 + 900 * (1 - 2 ** (-semitonos / 12));

export const LAMINAS = {
  primerDedo: {
    alt: 'Dónde va el primer dedo. En sol, re y la, a un tono de la cejilla. En mi, pegado a la cejilla, a un semitono.',
    svg: `<svg viewBox="0 0 360 200">
      <path d="M52 14 H360 V174 H52Z" fill="#1a1012"/><rect x="46" y="10" width="9" height="168" rx="3" fill="#fff3df"/>
      ${[['Mi', 1, 'Fa'], ['La', 2, 'Si'], ['Re', 2, 'Mi'], ['Sol', 2, 'La']].map(([c, s, n], i) => {
        const y = 34 + i * 40, x = enCuerda(s);
        return `<path d="M46 ${y} H360" stroke="#d9d2cf" stroke-width="${1.4 + i * 0.7}"/>${texto(20, y + 5, c)}
          <circle cx="${x}" cy="${y}" r="15" fill="#f3c88c"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:#2c0a14">1</text>${texto(x + 24, y - 6, n, 'start')}`;
      }).join('')}
      ${texto(50, 195, 'Cejilla')}
    </svg>`,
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
