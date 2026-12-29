// Micrófono y notas de referencia.
import { buscarNotas, detectarTono } from './detector.js';

const INTERVALO = 45; // ms entre lecturas
const GOLPE = 3000, GOLPE_FUERTE = 3900; // Hz del metrónomo: por encima de lo que se analiza del violín
let contexto, flujo, analizadorLargo, analizadorCrudo, grabacion = null;

function activarContexto() {
  contexto ??= new (window.AudioContext || window.webkitAudioContext)();
  return contexto.resume();
}

export const escuchando = () => Boolean(flujo);

/** Se llama al pulsar un botón: el navegador solo deja sonar después de un gesto. */
export const despertar = () => { activarContexto().catch(() => {}); };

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
  // Deja pasar las notas y sus primeros armónicos, y quita el metrónomo que entra por el micrófono.
  const filtro = [0.54, 1.31].reduce((antes, q) => {
    const f = contexto.createBiquadFilter();
    f.frequency.value = 1500;
    f.Q.value = 20 * Math.log10(q); // en este filtro, Q va en decibeles
    return antes.connect(f);
  }, fuente);
  filtro.connect(analizador);
  analizadorCrudo = contexto.createAnalyser(); // sin filtro, para oír el metrónomo
  analizadorCrudo.fftSize = 8192;
  fuente.connect(analizadorCrudo);
  analizadorLargo = contexto.createAnalyser(); // separa mejor dos notas a la vez
  analizadorLargo.fftSize = 8192;
  filtro.connect(analizadorLargo);
  flujo.getTracks()[0].onended = alCortarse;

  const mio = flujo;
  (function leer() {
    if (flujo !== mio) return fuente.disconnect();
    analizador.getFloatTimeDomainData(muestras);
    const hz = detectarTono(muestras, contexto.sampleRate);
    if (grabacion) anotarCuadro(muestras, hz);
    alOir(hz);
    setTimeout(leer, grabacion ? 20 : INTERVALO);
  })();
}

export function apagar() {
  flujo?.getTracks().forEach(t => t.stop());
  flujo = null;
}

/** Reloj del audio, en segundos. */
export const ahora = () => contexto.currentTime;

/**
 * Guarda lo que se oye para comparar el ritmo después.
 * @param entrada { desde, dura }: la cuenta inicial, que se conserva en crudo para medir el retraso
 * @param acordes t => [{ i, hzs }]: dobles cuerdas que podrían sonar en ese momento
 */
export function grabar(entrada, acordes) {
  grabacion = { cuadros: [], acordes, entrada, crudo: new Float32Array(Math.ceil(entrada.dura * contexto.sampleRate)) };
}

/** @returns {{ cuadros: object[], crudo: Float32Array, tasa: number } | null} */
export function dejarDeGrabar() {
  const g = grabacion;
  grabacion = null;
  return g && { cuadros: g.cuadros, crudo: g.crudo, tasa: contexto.sampleRate };
}

function anotarCuadro(muestras, hz) {
  const tasa = contexto.sampleRate, fin = contexto.currentTime, { cuadros, acordes, entrada, crudo } = grabacion;
  const faltaEntrada = Math.round((fin - entrada.desde) * tasa) - analizadorCrudo.fftSize;
  if (faltaEntrada < crudo.length) {
    const trozo = new Float32Array(analizadorCrudo.fftSize);
    analizadorCrudo.getFloatTimeDomainData(trozo);
    const salta = Math.max(0, -faltaEntrada), hasta = Math.min(trozo.length, crudo.length - faltaEntrada);
    if (hasta > salta) crudo.set(trozo.subarray(salta, hasta), faltaEntrada + salta);
  }
  // Cada lectura corresponde al centro del fragmento analizado.
  const t = fin - muestras.length / 2 / tasa, centro = muestras.subarray(768, 1280), dobles = {};
  let energia = 0;
  for (const v of centro) energia += v * v;
  const buscados = acordes(t);
  if (buscados.length) {
    const largas = new Float32Array(analizadorLargo.fftSize);
    analizadorLargo.getFloatTimeDomainData(largas);
    for (const { i, hzs } of buscados) {
      const r = buscarNotas(largas.subarray(-4096), tasa, hzs);
      if (r) dobles[i] = r;
    }
  }
  cuadros.push({ t, hz, nivel: Math.sqrt(energia / centro.length), dobles });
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

/** Golpe de metrónomo: agudo y muy corto. */
function golpear(t, fuerte) {
  const oscilador = contexto.createOscillator(), volumen = contexto.createGain();
  oscilador.frequency.value = fuerte ? GOLPE_FUERTE : GOLPE;
  volumen.gain.setValueAtTime(fuerte ? 0.5 : 0.35, t);
  volumen.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  oscilador.connect(volumen).connect(contexto.destination);
  oscilador.start(t);
  oscilador.stop(t + 0.06);
  oscilador.onended = () => golpes.delete(oscilador);
  golpes.add(oscilador);
}
export const hzDeGolpe = fuerte => fuerte ? GOLPE_FUERTE : GOLPE;

const golpes = new Set();
let compas = null; // metrónomo en marcha

/** @param cada segundos entre golpes; de cada grupo de `tiempos`, el primero va más fuerte */
export function encenderMetronomo(cada, tiempos) {
  activarContexto().catch(() => {});
  apagarMetronomo();
  compas = { inicio: contexto.currentTime + 0.1, cada, tiempos, listos: 0 };
  const preparar = () => {
    for (; compas.inicio + compas.listos * cada < contexto.currentTime + 1.5; compas.listos++) {
      const t = compas.inicio + compas.listos * cada;
      if (t >= contexto.currentTime) golpear(t, compas.listos % tiempos === 0);
    }
  };
  compas.reloj = setInterval(preparar, 400);
  preparar();
}
export function apagarMetronomo() {
  clearInterval(compas?.reloj);
  compas = null;
  callarGolpes();
}
/** Tiempo del compás que suena ahora (0 es el primero), o null si está apagado. */
export const tiempoDelMetronomo = () => compas && Math.max(0, Math.floor((contexto.currentTime - compas.inicio) / compas.cada)) % compas.tiempos;
function callarGolpes() {
  for (const g of golpes) g.stop();
  golpes.clear();
}

export function callarNotas() {
  clearInterval(agenda);
  callarGolpes();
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
 * @param notas [{ hz, inicio, dura, fuerza }], con inicio y dura en tiempos (negras); { golpe, inicio, fuerte } es un golpe de metrónomo
 * @param negra segundos que dura una negra
 * @returns momento en que empieza, en el reloj del audio
 */
export function tocarNotas(notas, negra) {
  activarContexto().catch(() => {});
  const t = contexto.currentTime + 0.1, faltan = [...notas].sort((a, b) => a.inicio - b.inicio);
  // Se preparan de a pocos segundos: una pieza larga tiene más de mil notas.
  let i = 0;
  const preparar = () => {
    for (; i < faltan.length && t + faltan[i].inicio * negra < contexto.currentTime + 4; i++) {
      const n = faltan[i];
      if (n.golpe) golpear(Math.max(contexto.currentTime, t + n.inicio * negra), n.fuerte);
      else sonar(n.hz, Math.max(contexto.currentTime, t + n.inicio * negra), n.dura * negra * 0.95, n.fuerza);
    }
    if (i === faltan.length) clearInterval(agenda);
  };
  clearInterval(agenda);
  agenda = setInterval(preparar, 1000);
  preparar();
  return t;
}
