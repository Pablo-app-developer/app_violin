// Micrófono y notas de referencia.
import { buscarNotas, detectarTono } from './detector.js';

const INTERVALO = 45; // ms entre lecturas
let contexto, flujo, analizadorLargo;

function activarContexto() {
  contexto ??= new (window.AudioContext || window.webkitAudioContext)();
  return contexto.resume();
}

export const escuchando = () => Boolean(flujo);

/** Llama a alOir(hz | null) unas 20 veces por segundo hasta que se apague. */
export async function encender(alOir, alCortarse) {
  await activarContexto();
  if (!navigator.mediaDevices) throw new DOMException('Hace falta https o localhost', 'SecurityError');
  // Los filtros pensados para voz deforman el sonido del violín.
  flujo = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const analizador = contexto.createAnalyser();
  analizador.fftSize = 2048;
  const muestras = new Float32Array(analizador.fftSize);
  const fuente = contexto.createMediaStreamSource(flujo);
  fuente.connect(analizador);
  analizadorLargo = contexto.createAnalyser(); // separa mejor dos notas a la vez
  analizadorLargo.fftSize = 8192;
  fuente.connect(analizadorLargo);
  flujo.getTracks()[0].onended = alCortarse;

  const mio = flujo;
  (function leer() {
    if (flujo !== mio) return fuente.disconnect();
    analizador.getFloatTimeDomainData(muestras);
    alOir(detectarTono(muestras, contexto.sampleRate));
    setTimeout(leer, INTERVALO);
  })();
}

export function apagar() {
  flujo?.getTracks().forEach(t => t.stop());
  flujo = null;
}

/** Desvío de cada nota de una doble cuerda, en centésimas. Ver buscarNotas. */
export function oirJuntas(hzs) {
  const muestras = new Float32Array(analizadorLargo.fftSize);
  analizadorLargo.getFloatTimeDomainData(muestras);
  return buscarNotas(muestras, contexto.sampleRate, hzs);
}

let sonando = [], agenda = null;

/** @param t momento de inicio en el reloj del contexto; dura en segundos */
function sonar(hz, t, dura, fuerza) {
  const oscilador = contexto.createOscillator(), filtro = contexto.createBiquadFilter(), volumen = contexto.createGain();
  const subida = Math.min(0.06, dura / 4), bajada = Math.min(0.25, dura / 3);
  oscilador.type = 'sawtooth';
  oscilador.frequency.value = hz;
  filtro.frequency.value = 2200;
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(fuerza, t + subida);
  volumen.gain.setValueAtTime(fuerza, t + dura - bajada);
  volumen.gain.linearRampToValueAtTime(0, t + dura);
  oscilador.connect(filtro).connect(volumen).connect(contexto.destination);
  oscilador.start(t);
  oscilador.stop(t + dura + 0.05);
  sonando.push(oscilador);
  oscilador.onended = () => { sonando = sonando.filter(o => o !== oscilador); };
}

export function callarNotas() {
  clearInterval(agenda);
  sonando.forEach(o => o.stop());
  sonando = [];
}

/** Toca una nota y devuelve cuántos ms conviene ignorar el micrófono para no oírse a sí misma. */
export function tocar(hz) {
  activarContexto().catch(() => {});
  sonar(hz, contexto.currentTime, 1.4, 0.18);
  return 1750;
}

/**
 * Toca varias notas a tiempo.
 * @param notas [{ hz, inicio, dura, fuerza }], con inicio y dura en tiempos (negras)
 * @param negra segundos que dura una negra
 */
export function tocarNotas(notas, negra) {
  activarContexto().catch(() => {});
  const t = contexto.currentTime + 0.1, faltan = [...notas].sort((a, b) => a.inicio - b.inicio);
  // Se preparan de a pocos segundos: una pieza larga tiene más de mil notas.
  let i = 0;
  const preparar = () => {
    for (; i < faltan.length && t + faltan[i].inicio * negra < contexto.currentTime + 4; i++) {
      const n = faltan[i];
      sonar(n.hz, Math.max(contexto.currentTime, t + n.inicio * negra), n.dura * negra * 0.95, n.fuerza);
    }
    if (i === faltan.length) clearInterval(agenda);
  };
  clearInterval(agenda);
  agenda = setInterval(preparar, 1000);
  preparar();
}
