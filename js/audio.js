// Micrófono y notas de referencia.
import { detectarTono } from './detector.js';

const INTERVALO = 45; // ms entre lecturas
let contexto, flujo;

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

function sonar(hz, espera, dura, fuerza) {
  const t = contexto.currentTime + espera;
  const oscilador = contexto.createOscillator(), filtro = contexto.createBiquadFilter(), volumen = contexto.createGain();
  oscilador.type = 'sawtooth';
  oscilador.frequency.value = hz;
  filtro.frequency.value = 2200;
  volumen.gain.setValueAtTime(0, t);
  volumen.gain.linearRampToValueAtTime(fuerza, t + 0.08);
  volumen.gain.setValueAtTime(fuerza, t + dura - 0.3);
  volumen.gain.linearRampToValueAtTime(0, t + dura);
  oscilador.connect(filtro).connect(volumen).connect(contexto.destination);
  oscilador.start(t);
  oscilador.stop(t + dura + 0.05);
}

// Devuelven cuántos ms conviene ignorar el micrófono, para que la app no se oiga a sí misma.

export function tocar(hz) {
  activarContexto().catch(() => {});
  sonar(hz, 0, 1.4, 0.18);
  return 1750;
}

/** @param acordes listas de frecuencias, una tras otra */
export function tocarAcordes(acordes, dura = 1.9) {
  activarContexto().catch(() => {});
  acordes.forEach((notas, i) => notas.forEach(hz => sonar(hz, i * dura, dura, 0.07)));
  return acordes.length * dura * 1000 + 350;
}
