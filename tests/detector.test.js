import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarNotas, detectarTono, mediana } from '../js/detector.js';
import { EJERCICIOS } from '../js/metodo.js';
import { CUERDAS, SEMITONOS, centesimas, frecuencia } from '../js/notas.js';

// Sonido parecido al de un violín: muchos armónicos y el segundo más fuerte que el primero.
function violin(hz, tasa, volumen = 0.1, largo = 2048) {
  return Float32Array.from({ length: largo }, (_, i) => {
    let v = 0;
    for (let k = 1; k <= 10 && k * hz < tasa / 2; k++) v += Math.sin((2 * Math.PI * k * hz * i) / tasa + k) * (k === 2 ? 1.4 : 1) / k;
    return v * volumen;
  });
}

for (const tasa of [44100, 48000]) {
  test(`reconoce todas las notas de primera posición a ${tasa} Hz`, () => {
    for (const c of CUERDAS) for (const s of SEMITONOS) for (const corrido of [-35, 0, 20]) {
      const midi = c.midi + s;
      const hz = detectarTono(violin(frecuencia(midi) * 2 ** (corrido / 1200), tasa), tasa);
      assert.ok(hz, `no detectó la nota ${midi}`);
      const error = centesimas(hz, midi) - corrido;
      assert.ok(Math.abs(error) < 3, `nota ${midi}: error de ${error.toFixed(1)} centésimas`);
    }
  });
}

test('el silencio y el ruido no son notas', () => {
  assert.equal(detectarTono(new Float32Array(2048), 48000), null);
  let semilla = 1;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647 - 0.5) * 0.2;
  assert.equal(detectarTono(Float32Array.from({ length: 2048 }, azar), 48000), null);
});

test('la mediana descarta una lectura suelta', () => assert.equal(mediana([440, 441, 880, 439, 440]), 440));

// Todas las dobles cuerdas del libro, sin repetir
const DOBLES = [...new Map(EJERCICIOS.flatMap(e => e.notas).filter(n => n.notas).map(n => [n.notas.map(m => m.midi).join(), n.notas.map(m => m.midi)])).values()];
const TASA = 48000, corrida = (midi, c) => frecuencia(midi) * 2 ** (c / 1200);
const alaVez = (...voces) => {
  const sonidos = voces.map(([hz, volumen]) => violin(hz, TASA, volumen, 8192));
  return sonidos[0].map((_, i) => sonidos.reduce((t, s) => t + s[i], 0));
};

test('en una doble cuerda mide cada nota por separado', () => {
  for (const [a, b] of DOBLES) for (const [da, db] of [[0, 0], [-30, 0], [0, 30], [25, -25]]) {
    const r = buscarNotas(alaVez([corrida(a, da), 0.08], [corrida(b, db), 0.06]), TASA, [frecuencia(a), frecuencia(b)]);
    assert.ok(r && r.every(d => d !== null), `${a}+${b}: falta una nota`);
    // En la octava, el segundo armónico de la grave se mezcla con la aguda: ahí se admite más margen.
    const margen = b - a === 12 ? 32 : 8;
    assert.ok(Math.abs(r[0] - da) < margen && Math.abs(r[1] - db) < margen, `${a}+${b} corridas ${da} y ${db}: ${r.map(x => x.toFixed(1))}`);
  }
});

test('en una doble cuerda avisa si falta una de las dos', () => {
  for (const [a, b] of DOBLES) {
    const buscadas = [frecuencia(a), frecuencia(b)];
    assert.equal(buscarNotas(alaVez([frecuencia(b), 0.1]), TASA, buscadas)[0], null, `${a}+${b}: sin la grave`);
    // Una octava no se puede distinguir así: la nota grave ya contiene a la aguda.
    if (b - a !== 12) assert.equal(buscarNotas(alaVez([frecuencia(a), 0.1]), TASA, buscadas)[1], null, `${a}+${b}: sin la aguda`);
  }
  assert.equal(buscarNotas(new Float32Array(8192), TASA, [293, 440]), null);
});
