import test from 'node:test';
import assert from 'node:assert/strict';
import { GUIAS, corrida, distancia, dondeCae, manoEn, TONALIDADES } from '../js/guias.js';
import { EJERCICIOS } from '../js/metodo.js';
import { juntas, nombreDe, semitonosDe } from '../js/notas.js';

test('las guías de un violín 4/4 quedan donde las ponen los profesores', () => {
  // Medidas usuales: 35, 66, 80 y 106 mm, con 2 mm de margen
  [35, 66, 80, 106].forEach((mm, i) => assert.ok(Math.abs(distancia(325, GUIAS[i]) - mm) < 2.5, `guía ${i + 1}: ${distancia(325, GUIAS[i])}`));
  assert.equal(distancia(300, 12), 150);
});

test('convierte lo desafinado en milímetros', () => {
  assert.equal(corrida(325, 2, 0), 0);
  assert.ok(Math.abs(corrida(325, 2, 100) - (distancia(325, 3) - distancia(325, 2))) < 1e-9);
  assert.ok(corrida(325, 5, 10) > 1 && corrida(325, 5, 10) < 2);
  assert.ok(corrida(325, 5, -10) < 0);
});

test('la mano en cada tonalidad', () => {
  const nombres = armadura => manoEn(armadura).map(nombreDe).join(' ');
  assert.equal(nombres(''), 'La Si Do Re Mi Fa Sol La Si Do Re Mi Fa Sol La Si');
  assert.equal(nombres('F#C#'), 'La Si Do♯ Re Mi Fa♯ Sol La Si Do♯ Re Mi Fa♯ Sol La Si');
  assert.equal(nombres('BbEbAb'), 'La♭ Si♭ Do Re Mi♭ Fa Sol La♭ Si♭ Do Re Mi♭ Fa Sol La♭ Si♭');
  for (const [, armadura] of TONALIDADES) for (const n of manoEn(armadura)) assert.ok(dondeCae(semitonosDe(n)), nombreDe(n));
});

test('toda nota pisada del libro tiene su lugar respecto a las guías', () => {
  for (const e of EJERCICIOS) for (const n of e.notas.flatMap(juntas)) if (n.dedo) assert.ok(dondeCae(semitonosDe(n)), `n.º ${e.id}: ${nombreDe(n)} ${semitonosDe(n)}`);
});
