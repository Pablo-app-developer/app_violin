import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, ejercicio, midiDe } from '../js/metodo.js';
import { nombreNota } from '../js/notas.js';

test('en cada compás, las dos voces suman los tiempos justos', () => {
  for (const e of EJERCICIOS) for (const voz of [e.alumno, e.maestro]) for (let c = 0; c < e.compases; c++) {
    const suma = voz.filter(n => n.compas === c).reduce((t, n) => t + n.dura, 0);
    assert.equal(suma, e.porCompas, `n.º ${e.numero}, compás ${c + 1}`);
  }
});

test('notas en notación inglesa', () => assert.deepEqual(['A3', 'C4', 'G#4', 'B5'].map(midiDe), [57, 60, 68, 83]));

test('el ejercicio 3 usa fa natural y si natural', () => {
  assert.deepEqual([...new Set(ejercicio(3).notas.map(n => nombreNota(n.midi)))], ['La', 'Mi', 'Fa', 'Si']);
});
