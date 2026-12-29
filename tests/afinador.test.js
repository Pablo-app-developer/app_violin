import test from 'node:test';
import assert from 'node:assert/strict';
import { consejoAfinador } from '../js/afinador.js';
import { CUERDAS, centesimas, frecuencia } from '../js/notas.js';

const APRIETA = /aprieta|sube|gira/;

test('nunca pide apretar una cuerda que ya está alta', () => {
  for (let d = 6; d < 1500; d += 7) for (const elegida of [true, false]) assert.doesNotMatch(consejoAfinador(d, elegida), APRIETA);
});

test('una cuerda sol muy apretada no se confunde con re baja', () => {
  const hz = frecuencia(CUERDAS[0].midi + 4.5); // más cerca de re que de sol
  assert.doesNotMatch(consejoAfinador(centesimas(hz, CUERDAS[1].midi), false), APRIETA); // detectada sola, como re
  assert.match(consejoAfinador(centesimas(hz, CUERDAS[0].midi), true), /afloja/);
});

test('cerca de la nota manda al microafinador; lejos, a la clavija', () => {
  assert.match(consejoAfinador(-30, false), /microafinador/);
  assert.match(consejoAfinador(-400, true), /clavija/);
});
