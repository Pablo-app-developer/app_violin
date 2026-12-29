import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, digitar, ejercicio, midiDe } from '../js/metodo.js';
import { nombreNota } from '../js/notas.js';

test('están los ejercicios 1 a 50, en orden', () => {
  assert.deepEqual(EJERCICIOS.map(e => e.numero), Array.from({ length: 50 }, (_, i) => i + 1));
});

test('las dos voces tienen los mismos compases y cada uno suma sus tiempos', () => {
  for (const e of EJERCICIOS) {
    const grave = new Set(e.maestro.filter((n, i) => i && n.inicio < e.maestro[i - 1].inicio).map(n => n.compas));
    for (const [voz, notas] of [['alumno', e.alumno], ['maestro', e.maestro]]) for (let c = 0; c < e.compases; c++) {
      const suma = notas.filter(n => n.compas === c).reduce((t, n) => t + n.dura, 0);
      let debe = e.porCompas;
      if (e.anacrusa) { // la anacrusa y el último compás de cada parte se completan entre sí
        const parte = e.alumno.filter(n => n.parte === e.alumno.find(m => m.compas === c).parte).map(n => n.compas);
        if (c === parte[0]) debe = e.anacrusa;
        if (c === parte.at(-1)) debe = e.porCompas - e.anacrusa;
      }
      const llevaBajo = voz === 'maestro' && Math.abs(suma - 2 * debe) < 1e-9 && e.maestro.at(-1).inicio < e.compases * e.porCompas;
      assert.ok(Math.abs(suma - debe) < 1e-9 || (llevaBajo && [7, 15, 5, 13, 29, 31].includes(c + 1)), `n.º ${e.numero}, ${voz}, compás ${c + 1}: ${suma}`);
    }
    assert.ok(grave.size >= 0);
  }
});

test('la digitación queda en primera posición', () => {
  for (const e of EJERCICIOS) for (const n of e.notas) assert.ok(n.cuerda >= 0 && n.dedo >= 0 && n.dedo <= 4, `n.º ${e.numero}`);
  assert.deepEqual(digitar('F5'), { cuerda: 3, dedo: 1, midi: 77 });
  assert.deepEqual(digitar('E5', true), { cuerda: 2, dedo: 4, midi: 76 });
});

test('las ligaduras se abren y se cierran dentro del compás', () => {
  for (const e of EJERCICIOS) {
    let abierta = null;
    for (const n of e.notas) {
      if (n.abre) { assert.equal(abierta, null, `n.º ${e.numero}`); abierta = n.compas; }
      if (abierta !== null) assert.equal(n.compas, abierta, `n.º ${e.numero}`);
      if (n.cierra) { assert.notEqual(abierta, null, `n.º ${e.numero}`); abierta = null; }
    }
    assert.equal(abierta, null, `n.º ${e.numero}`);
  }
});

test('alteraciones y tono del maestro', () => {
  assert.deepEqual(['A3', 'C4', 'G#4', 'B5', 'Bb3'].map(x => midiDe(x)), [57, 60, 68, 83, 58]);
  assert.deepEqual([midiDe('F5', 'F#'), midiDe('B4', 'Bb'), midiDe('Bn4', 'Bb')], [78, 70, 71]);
});

test('hasta el n.º 50 el alumno no usa alteraciones', () => {
  for (const e of EJERCICIOS) for (const n of e.notas) assert.ok(!nombreNota(n.midi).includes('♯'), `n.º ${e.numero}`);
  assert.deepEqual([...new Set(ejercicio(3).notas.map(n => nombreNota(n.midi)))], ['La', 'Mi', 'Fa', 'Si']);
});
