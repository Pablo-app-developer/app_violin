// Detección de la nota que suena, con el algoritmo YIN (de Cheveigné y Kawahara, 2002).

const VOLUMEN_MINIMO = 0.006;
const UMBRAL = 0.15;
const HZ_MIN = 170; // un poco por debajo del sol al aire (196 Hz)
const HZ_MAX = 1300;

/**
 * @param {Float32Array} muestras fragmento de audio (2048 muestras funciona bien)
 * @param {number} tasa muestras por segundo
 * @returns {number|null} frecuencia en Hz, o null si hay silencio o no hay una nota clara
 */
export function detectarTono(muestras, tasa) {
  let energia = 0;
  for (const v of muestras) energia += v * v;
  if (Math.sqrt(energia / muestras.length) < VOLUMEN_MINIMO) return null;

  const max = Math.min(Math.floor(tasa / HZ_MIN), muestras.length >> 1);
  const min = Math.floor(tasa / HZ_MAX);
  const ventana = muestras.length - max - 1;
  const d = new Float32Array(max + 2);

  // Diferencia normalizada: cae cerca de 0 cuando el desfase coincide con el periodo.
  let acumulado = 0;
  for (let t = 1; t <= max + 1; t++) {
    let suma = 0;
    for (let i = 0; i < ventana; i++) {
      const dif = muestras[i] - muestras[i + t];
      suma += dif * dif;
    }
    acumulado += suma;
    d[t] = acumulado ? (suma * t) / acumulado : 1;
  }

  let periodo = -1;
  for (let t = min; t <= max; t++) {
    if (d[t] < UMBRAL) {
      while (t < max && d[t + 1] < d[t]) t++;
      periodo = t;
      break;
    }
  }
  if (periodo < 2) return null;

  // Ajuste parabólico: precisión mayor que una muestra.
  const a = d[periodo - 1], b = d[periodo], c = d[periodo + 1];
  const curva = a - 2 * b + c;
  return tasa / (periodo + (curva ? (a - c) / (2 * curva) : 0));
}

export const mediana = valores => [...valores].sort((x, y) => x - y)[valores.length >> 1];

const ventanas = new Map(); // ventana de Hann por tamaño
function ventanaDe(n) {
  if (!ventanas.has(n)) ventanas.set(n, Float32Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))));
  return ventanas.get(n);
}

/** Cuánto suena una frecuencia exacta (algoritmo de Goertzel). */
export function nivel(muestras, w, hz, tasa) {
  const giro = 2 * Math.cos((2 * Math.PI * hz) / tasa);
  let a = 0, b = 0;
  for (let i = 0; i < muestras.length; i++) [a, b] = [muestras[i] * w[i] + giro * a - b, a];
  return (Math.sqrt(Math.max(0, a * a + b * b - giro * a * b)) * 4) / muestras.length;
}

const ALCANCE = 90, SALTO = 15;  // centésimas alrededor de cada nota buscada
const PRESENTE = 0.12;           // nivel mínimo, comparado con el volumen total

/**
 * Busca varias notas que suenan a la vez, como en una doble cuerda.
 * @param {number[]} hzs frecuencias esperadas, de la más grave a la más aguda
 * @returns {(number|null)[]|null} por cada nota, su desvío en centésimas o null si no suena; null si hay silencio
 */
export function buscarNotas(muestras, tasa, hzs) {
  let energia = 0;
  for (const v of muestras) energia += v * v;
  const volumen = Math.sqrt(energia / muestras.length);
  if (volumen < VOLUMEN_MINIMO) return null;
  const w = ventanaDe(muestras.length);
  return hzs.map((hz, i) => {
    // En las cuerdas graves el violín casi no emite la nota base: sirven también sus armónicos,
    // salvo los que coinciden con los de la otra nota.
    const otras = hzs.filter((_, j) => j !== i).flatMap(o => [o, 2 * o, 3 * o]);
    const libres = [1, 2, 3].filter(k => k === 1 || i === 0 && otras.every(o => Math.abs(1200 * Math.log2((k * hz) / o)) > 180));
    let mejor = { fuerza: 0 };
    for (const k of libres) {
      const curva = [];
      for (let c = -ALCANCE; c <= ALCANCE; c += SALTO) curva.push(nivel(muestras, w, k * hz * 2 ** (c / 1200), tasa));
      const j = curva.indexOf(Math.max(...curva));
      // Un máximo en el borde puede ser la falda de un armónico de la otra nota (re y mi♭ agudo): no cuenta.
      const borde = j === 0 || j === curva.length - 1;
      if (curva[j] <= mejor.fuerza || (borde && otras.some(o => Math.abs(1200 * Math.log2((k * hz) / o)) < 180))) continue;
      const [a, b, c] = [curva[j - 1], curva[j], curva[j + 1]];
      const ajuste = a === undefined || c === undefined ? 0 : (a - c) / (2 * (a - 2 * b + c));
      mejor = { fuerza: b, desvio: (j + ajuste) * SALTO - ALCANCE };
    }
    return mejor.fuerza > PRESENTE * volumen ? mejor.desvio : null;
  });
}
