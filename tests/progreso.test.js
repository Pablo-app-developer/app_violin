import test from 'node:test';
import assert from 'node:assert/strict';
import { nota } from '../js/notas.js';
import { cargar, fechaLocal, guardar, progresoVacio, registrar, resumen } from '../js/progreso.js';

const almacen = () => {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

test('registra y ordena de la más difícil a la más fácil', () => {
  const p = progresoVacio();
  registrar(p, nota(2, 0), 5, '2026-12-28');
  registrar(p, nota(2, 1), -40, '2026-12-28');
  registrar(p, nota(2, 1), 20, '2026-12-29');
  assert.equal(p.total, 3);
  assert.deepEqual(p.dias['2026-12-28'], { n: 2, abs: 45 });
  assert.deepEqual(resumen(p)[0], { cuerda: 2, dedo: 1, semitonos: 2, desvio: 30, tendencia: -10 });
});

test('guarda, recupera y aguanta datos dañados', () => {
  const a = almacen(), p = progresoVacio();
  registrar(p, nota(3, 2), 12);
  guardar({ ajustes: { la: 442 }, progreso: p }, a);
  assert.deepEqual(cargar(a), { ajustes: { la: 442 }, progreso: p });
  a.setItem('violin-al-oido', '{roto');
  assert.deepEqual(cargar(a).progreso, progresoVacio());
});

test('la fecha es la local', () => assert.equal(fechaLocal(new Date(2026, 11, 28, 23, 30)), '2026-12-28'));

test('distingue el primer dedo pegado a la cejilla', () => {
  const p = progresoVacio();
  registrar(p, nota(3, 1), 10);
  registrar(p, nota(3, 1, -1), 20);
  assert.deepEqual(resumen(p).map(r => r.semitonos), [1, 2]);
});

test('sigue en el avance más nuevo entre dos dispositivos', async () => {
  const { avanceMasNuevo } = await import('../js/progreso.js');
  const celular = { clase: 'clase-2', paso: 3, cuando: 200 }, computador = { clase: 'clase-1', paso: 0, cuando: 100 };
  assert.equal(avanceMasNuevo(computador, celular), celular);
  assert.equal(avanceMasNuevo(celular, computador), celular);
  assert.equal(avanceMasNuevo(null, celular), celular);
  assert.equal(avanceMasNuevo(celular, null), celular);
});
