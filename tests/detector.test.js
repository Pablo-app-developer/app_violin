import test from 'node:test';
import assert from 'node:assert/strict';
import { detectarTono, mediana } from '../js/detector.js';
import { CUERDAS, SEMITONOS, centesimas, frecuencia } from '../js/notas.js';

// Sonido parecido al de un violín: muchos armónicos y el segundo más fuerte que el primero.
function violin(hz, tasa, volumen = 0.1) {
  return Float32Array.from({ length: 2048 }, (_, i) => {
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
