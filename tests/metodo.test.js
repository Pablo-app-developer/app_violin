import test from 'node:test';
import assert from 'node:assert/strict';
import { EJERCICIOS, deCorrido, digitar, ejercicio, midiDe, recorrido } from '../js/metodo.js';
import { nombreDe, nombreNota } from '../js/notas.js';

const NUMERADOS = EJERCICIOS.filter(e => Number.isInteger(e.id));

test('está el libro completo: ejercicios 1 a 114, en orden, y 15 arpegios', () => {
  assert.deepEqual(NUMERADOS.map(e => e.numero), Array.from({ length: 114 }, (_, i) => i + 1));
  assert.equal(EJERCICIOS.length, 129);
  assert.equal(new Set(EJERCICIOS.map(e => e.id)).size, 129);
});

test('las dos voces tienen los mismos compases y cada uno suma sus tiempos', () => {
  for (const e of EJERCICIOS) {
    const voces = [['alumno', e.alumno], ...(e.maestro.length ? [['maestro', e.maestro.filter(n => !n.bajo)]] : [])];
    for (const [voz, notas] of voces) for (let c = 0; c < e.compases; c++) {
      const suma = notas.filter(n => n.compas === c).reduce((t, n) => t + n.dura, 0);
      let debe = [e.porCompas];
      if (e.anacrusa) { // la anacrusa y el último compás de cada parte se completan entre sí, salvo si el libro escribe el final entero
        const parte = e.alumno.filter(n => n.parte === e.alumno.find(m => m.compas === c).parte).map(n => n.compas);
        if (c === parte[0]) debe = [e.anacrusa];
        if (c === parte.at(-1)) debe.push(e.porCompas - e.anacrusa);
      }
      assert.ok(debe.some(d => Math.abs(suma - d) < 1e-6), `n.º ${e.id}, ${voz}, compás ${c + 1}: ${suma}`);
    }
  }
});

test('la segunda voz del maestro cabe en su compás', () => {
  for (const e of EJERCICIOS) for (const n of e.maestro.filter(m => m.bajo)) {
    const inicio = e.maestro.find(m => m.compas === n.compas && !m.bajo).inicio;
    assert.ok(n.inicio >= inicio && n.inicio + n.dura <= inicio + e.porCompas + 1e-6, `n.º ${e.id}`);
  }
});

test('la digitación queda en primera posición', () => {
  for (const e of EJERCICIOS) for (const n of e.notas) assert.ok(n.cuerda >= 0 && n.dedo >= 0 && n.dedo <= 4, `n.º ${e.numero}`);
  assert.deepEqual(digitar('F5'), { cuerda: 3, dedo: 1, midi: 77 });
  assert.deepEqual(digitar('E5', true), { cuerda: 2, dedo: 4, midi: 76 });
});

test('cada ligadura que se abre se cierra', () => {
  for (const e of EJERCICIOS) {
    let abierta = false;
    for (const n of e.alumno) {
      if (n.abre) { assert.equal(abierta, false, `n.º ${e.id}, compás ${n.compas + 1}`); abierta = true; }
      if (n.cierra) { assert.equal(abierta, true, `n.º ${e.id}, compás ${n.compas + 1}`); abierta = false; }
    }
    assert.equal(abierta, false, `n.º ${e.id}`);
  }
});

test('las dobles cuerdas usan cuerdas vecinas y caben en primera posición', () => {
  let dobles = 0;
  for (const e of EJERCICIOS) for (const n of e.alumno.filter(m => m.notas)) {
    const [grave, aguda] = n.notas;
    dobles++;
    assert.equal(aguda.cuerda - grave.cuerda, 1, `n.º ${e.id}, compás ${n.compas + 1}`);
    assert.ok(n.notas.every(m => m.dedo >= 0 && m.dedo <= 4), `n.º ${e.id}`);
    assert.ok(grave.dedo === 0 || aguda.dedo === 0 || grave.dedo !== aguda.dedo || grave.semitonos === aguda.semitonos, `n.º ${e.id}`);
  }
  assert.ok(dobles > 100);
});

test('la prolongación no se vuelve a tocar y alarga la nota', () => {
  const e = ejercicio(70), primero = e.alumno.slice(0, 2);
  assert.deepEqual(primero.map(n => [n.dura, Boolean(n.sigue)]), [[2, false], [1, true]]);
  assert.equal(primero[0].suena, 3);
  assert.deepEqual(e.notas.map(n => [n.midi, n.suena]), ejercicio(69).notas.map(n => [n.midi, n.suena])); // la misma melodía, escrita de dos maneras
});

test('las repeticiones siguen el libro', () => {
  const tramos = id => recorrido(ejercicio(id)).map(p => [p.inicio, p.largo]);
  assert.equal(tramos(103).length, 1);
  assert.deepEqual(tramos(52), [[0, 24], [0, 24], [24, 24], [24, 24]]);
  assert.deepEqual(tramos(107), [[0, 102], [0, 99], [102, 123]]); // la segunda vez salta la primera casilla
  assert.equal(tramos(114).length, 3);
  const oir = (id, compases) => deCorrido(ejercicio(id), compases).map(p => [p.inicio, p.largo]);
  assert.deepEqual(oir(52), [[0, 48]]);
  assert.deepEqual(oir(107), [[0, 99], [102, 123]]);
  assert.deepEqual(oir(107, [23, 43]), [[66, 33], [102, 27]]);
  assert.deepEqual(oir(105, [1, 16]), [[0, 32.5]]);
});

test('la anacrusa no cuenta al numerar los compases', () => {
  assert.deepEqual([ejercicio(103).numeros[0], ejercicio(103).numeros.at(-1)], [1, 36]);
  assert.deepEqual([ejercicio(105).numeros[0], ejercicio(105).numeros.at(-1)], [0, 47]);
  assert.equal(ejercicio(71).numeros.at(-1), 16);
});

test('alteraciones y tono del maestro', () => {
  assert.deepEqual(['A3', 'C4', 'G#4', 'B5', 'Bb3'].map(x => midiDe(x)), [57, 60, 68, 83, 58]);
  assert.deepEqual([midiDe('F5', 'F#'), midiDe('B4', 'Bb'), midiDe('Bn4', 'Bb')], [78, 70, 71]);
});

test('hasta el n.º 50 el alumno no usa alteraciones', () => {
  for (const e of NUMERADOS.slice(0, 50)) for (const n of e.notas) assert.ok(!nombreNota(n.midi).includes('♯'), `n.º ${e.numero}`);
  assert.deepEqual([...new Set(ejercicio(3).notas.map(n => nombreNota(n.midi)))], ['La', 'Mi', 'Fa', 'Si']);
});

test('los nombres siguen la armadura: si♭, no la♯', () => {
  const nombres = id => [...new Set(ejercicio(id).notas.map(nombreDe))].filter(n => /[♯♭]/.test(n)).sort();
  assert.deepEqual(nombres(88), ['Si♭']);
  assert.deepEqual(nombres(81), ['Do♯', 'Fa♯', 'Sol♯']);
  assert.deepEqual(nombres(100), ['La♭', 'Mi♭', 'Si♭']);
});
