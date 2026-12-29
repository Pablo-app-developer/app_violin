import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASES } from '../js/clases.js';
import { LAMINAS } from '../js/laminas.js';
import { LECCIONES } from '../js/lecciones.js';
import { ejercicio } from '../js/metodo.js';
import { normalizar } from '../js/progreso.js';

test('cada paso tiene lo que su tipo necesita', () => {
  for (const c of CLASES) for (const p of c.pasos) {
    assert.ok(p.titulo && p.texto.length && p.minutos > 0, p.titulo);
    assert.ok(['leer', 'afinar', 'arcadas', 'serie', 'duo'].includes(p.tipo), p.titulo);
    if (p.tipo === 'arcadas') assert.ok(p.cantidad > 0 && p.cuerda >= 0 && p.cuerda < 4, p.titulo);
    if (p.tipo === 'serie') assert.ok(ejercicio(p.ejercicio) || LECCIONES.some(l => l.id === p.leccion), p.titulo);
    if (p.tipo === 'duo') assert.ok(p.ejercicios.length && p.ejercicios.every(ejercicio), p.titulo);
    if (p.lamina) assert.ok(LAMINAS[p.lamina], p.titulo);
  }
});

test('los tramos de cada pieza larga la cubren completa, sin huecos', () => {
  for (const c of CLASES) {
    const tramos = c.pasos.filter(p => p.tramo);
    if (!tramos.length) continue;
    assert.equal(tramos[0].tramo[0], 1, c.titulo);
    tramos.slice(1).forEach((p, i) => assert.equal(p.tramo[0], tramos[i].tramo[1] + 1, c.titulo));
    assert.equal(tramos.at(-1).tramo[1], ejercicio(tramos[0].ejercicio).numeros.at(-1), c.titulo);
  }
});

test('los arpegios del libro están en las clases', () => {
  const vistos = CLASES.flatMap(c => c.pasos.map(p => p.ejercicio)).filter(id => /^\d+[bc]$/.test(id));
  assert.equal(new Set(vistos).size, 15);
});

test('convierte el progreso de la primera versión', () => {
  const p = normalizar({ total: 2, notes: { '2-1': { n: 2, abs: 30, sum: -10 } }, days: { '2026-12-28': { n: 2, abs: 30 } }, done: { uno: 1 } });
  assert.deepEqual(p.notas['2-1'], { n: 2, abs: 30, suma: -10 });
  assert.deepEqual([p.total, p.terminadas, p.clases], [2, { uno: 1 }, {}]);
});

test('las clases recorren los ejercicios 1 a 114 sin saltos ni repetidos', () => {
  const vistos = CLASES.flatMap(c => c.pasos.filter(p => p.tipo === 'duo').flatMap(p => p.ejercicios)).filter(Number.isInteger);
  assert.deepEqual(vistos, Array.from({ length: 114 }, (_, i) => i + 1));
  assert.equal(CLASES.length, 51);
  assert.equal(new Set(CLASES.map(c => c.id)).size, 51);
});
