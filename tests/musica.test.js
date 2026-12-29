import test from 'node:test';
import assert from 'node:assert/strict';
import { centesimas, frecuencia, gradoPentagrama, nombreNota, nota } from '../js/notas.js';
import { LECCIONES } from '../js/lecciones.js';

test('dedos y notas en la cuerda la', () => {
  assert.deepEqual([0, 1, 2, 3].map(d => nombreNota(nota(2, d).midi)), ['La', 'Si', 'Do♯', 'Re']);
});

test('frecuencias y centésimas', () => {
  assert.equal(frecuencia(69), 440);
  assert.equal(frecuencia(69, 442), 442);
  assert.ok(Math.abs(centesimas(880, 69) - 1200) < 1e-9);
});

test('lugar en el pentagrama', () => {
  assert.equal(gradoPentagrama(64), 0);  // mi4, primera línea
  assert.equal(gradoPentagrama(69), 3);  // la4, segundo espacio
  assert.equal(gradoPentagrama(55), -5); // sol3, bajo dos líneas adicionales
  assert.equal(gradoPentagrama(81), 10); // la5, primera línea adicional superior
});

test('las lecciones están bien escritas', () => {
  assert.equal(new Set(LECCIONES.map(l => l.id)).size, LECCIONES.length);
  for (const l of LECCIONES) {
    assert.ok(l.titulo && l.detalle && l.consejo, l.id);
    assert.ok(l.notas.length > 0 && l.notas.every(n => Number.isInteger(n.midi)), l.id);
  }
});
