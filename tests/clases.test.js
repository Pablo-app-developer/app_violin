import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASES, RUTA } from '../js/clases.js';
import { LAMINAS } from '../js/laminas.js';
import { LECCIONES } from '../js/lecciones.js';
import { normalizar } from '../js/progreso.js';

test('cada paso tiene lo que su tipo necesita', () => {
  for (const c of CLASES) for (const p of c.pasos) {
    assert.ok(p.titulo && p.texto.length && p.minutos > 0, p.titulo);
    assert.ok(['leer', 'afinar', 'arcadas', 'serie'].includes(p.tipo), p.titulo);
    if (p.tipo === 'arcadas') assert.ok(p.cantidad > 0 && p.cuerda >= 0 && p.cuerda < 4, p.titulo);
    if (p.tipo === 'serie') assert.ok(p.notas?.length || LECCIONES.some(l => l.id === p.leccion), p.titulo);
    if (p.lamina) assert.ok(LAMINAS[p.lamina], p.titulo);
  }
});

test('la ruta apunta a clases que existen', () => {
  for (const r of RUTA) if (r.clase) assert.ok(CLASES.some(c => c.id === r.clase));
});

test('convierte el progreso de la primera versión', () => {
  const p = normalizar({ total: 2, notes: { '2-1': { n: 2, abs: 30, sum: -10 } }, days: { '2026-12-28': { n: 2, abs: 30 } }, done: { uno: 1 } });
  assert.deepEqual(p.notas['2-1'], { n: 2, abs: 30, suma: -10 });
  assert.deepEqual([p.total, p.terminadas, p.clases], [2, { uno: 1 }, {}]);
});
