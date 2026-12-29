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
