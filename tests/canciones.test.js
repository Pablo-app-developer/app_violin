import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASES } from '../js/clases.js';
import { CANCIONES, ejercicio } from '../js/metodo.js';
import { nombreNota } from '../js/notas.js';

test('cada compás suma sus tiempos y tiene acorde', () => {
  for (const c of CANCIONES) for (let k = 0; k < c.compases; k++) {
    const suma = v => v.filter(n => n.compas === k).reduce((t, n) => t + n.dura, 0);
    const debe = !c.anacrusa ? c.porCompas : k === 0 ? c.anacrusa : k === c.compases - 1 ? c.porCompas - c.anacrusa : c.porCompas;
    assert.equal(suma(c.alumno), debe, `${c.titulo}, compás ${k + 1}`);
    if (!(c.anacrusa && k === 0)) assert.equal(suma(c.maestro), debe, `${c.titulo}, acompañamiento, compás ${k + 1}`);
  }
});

test('cada canción usa solo dedos y figuras que ya se enseñaron', () => {
  const dedos = new Set(), figuras = new Set();
  let usadas = 0;
  for (const c of CLASES) {
    for (const p of c.pasos.filter(p => Number.isInteger(p.ejercicio))) for (const n of ejercicio(p.ejercicio).notas) {
      dedos.add(`${n.cuerda}-${n.dedo}`);
      figuras.add(n.dura);
    }
    for (const p of c.pasos.filter(p => typeof p.ejercicio === 'string')) {
      usadas++;
      for (const n of ejercicio(p.ejercicio).notas) {
        assert.ok(dedos.has(`${n.cuerda}-${n.dedo}`), `${p.titulo}: ${nombreNota(n.midi)}, dedo ${n.dedo}`);
        assert.ok(!nombreNota(n.midi).includes('♯'), p.titulo);
        assert.ok(figuras.has(n.dura) || n.dura === 4 || n.dura === 1.5 || /dos tiempos/.test(p.texto.join()), `${p.titulo}: duración ${n.dura}`);
      }
    }
  }
  assert.equal(usadas, CANCIONES.length);
});
