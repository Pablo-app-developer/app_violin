import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarNotas, detectarTono } from '../js/detector.js';
import { ejercicio } from '../js/metodo.js';
import { frecuencia } from '../js/notas.js';
import { evaluar, explicar, medirRetraso } from '../js/ritmo.js';

const TASA = 24000;
let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647 - 0.5;

/** Graba una interpretación. @param cambia (nota escrita, índice) => { mueve, cents, dura, calla } */
function tocar(id, negra, cambia = () => ({}), retraso = 0.12) {
  const pieza = ejercicio(id), escritas = [], silencios = [];
  for (const n of pieza.alumno) {
    const e = { t: 1 + n.inicio * negra, dura: (n.suena ?? n.dura) * negra, compas: pieza.numeros[n.compas] };
    if (n.silencio) { if (e.dura > 0.6) silencios.push(e); } else if (!n.sigue) escritas.push({ ...e, notas: n.notas ?? [n], larga: n.dura >= 2 });
  }
  const fin = escritas.at(-1).t + escritas.at(-1).dura + 1, sonido = new Float32Array(Math.ceil(fin * TASA)).map(() => azar() * 0.004);
  escritas.forEach((e, i) => {
    const { mueve = 0, cents = 0, dura = e.dura, calla } = cambia(e, i);
    if (calla) return;
    const desde = Math.round((e.t + mueve + retraso) * TASA), largo = Math.floor((dura - 0.02) * TASA);
    for (const n of e.notas) for (let k = 1; k <= 8; k++) {
      const w = (2 * Math.PI * k * frecuencia(n.midi) * 2 ** (cents / 1200)) / TASA;
      for (let s = 0; s < largo && desde + s < sonido.length; s++) {
        if (desde + s >= 0) sonido[desde + s] += 0.07 * Math.min(1, s / 900, (largo - s) / 700) * Math.sin(w * s + k) * (k === 2 ? 1.4 : 1) / k;
      }
    }
  });
  const cuadros = [];
  for (let s = 4096; s < sonido.length; s += Math.round(TASA * 0.028)) {
    const m = sonido.subarray(s - 1024, s), t = (s - 512) / TASA, dobles = {};
    escritas.forEach((e, i) => {
      if (e.notas.length > 1 && t - retraso > e.t - 0.5 && t - retraso < e.t + e.dura + 0.3) {
        const r = buscarNotas(sonido.subarray(s - 2048, s), TASA, e.notas.map(n => frecuencia(n.midi)));
        if (r) dobles[i] = r;
      }
    });
    let v = 0;
    for (const x of m.subarray(384, 640)) v += x * x;
    cuadros.push({ t, hz: detectarTono(m, TASA), nivel: Math.sqrt(v / 256), dobles });
  }
  return { escritas, silencios, cuadros, retraso };
}
const estados = r => r.notas.map(n => n.estado);
const cuantas = (r, e) => estados(r).filter(x => x === e).length;

test('una interpretación a tiempo sale bien', () => {
  for (const [id, negra] of [[5, 1.2], [42, 1], [76, 1], [87, 1.2], [68, 1.2], [57, 0.9]]) {
    const pasada = tocar(id, negra), r = evaluar(pasada);
    const medidas = r.notas.length - cuantas(r, 'sin');
    assert.ok(cuantas(r, 'bien') >= medidas * 0.97, `n.º ${id}: ${cuantas(r, 'bien')} de ${medidas}; ${JSON.stringify(r.notas.filter(n => !['bien', 'sin'].includes(n.estado)))}`);
    assert.ok(cuantas(r, 'sin') <= r.notas.length * 0.1, `n.º ${id}: ${cuantas(r, 'sin')} sin medir`);
    assert.equal(r.invadidos.length, 0, `n.º ${id}`);
    assert.ok(r.notas.every(n => !n.corta), `n.º ${id}`);
  }
});

test('reconoce entradas tardías, adelantadas y notas que faltan', () => {
  const pasada = tocar(42, 1, (e, i) => i === 4 ? { mueve: 0.25, dura: e.dura - 0.25 } : i === 9 ? { mueve: -0.22 } : i === 8 ? { dura: e.dura - 0.24 } : i === 14 ? { calla: true } : {});
  const e = estados(evaluar(pasada));
  assert.deepEqual([e[4], e[9], e[14]], ['tarde', 'pronto', 'falta']);
  assert.equal(e.filter(x => x !== 'bien' && x !== 'sin').length, 3);
});

test('quien va siempre tarde lo sabe si se midió el retraso; con audífonos, solo si va parejo', () => {
  const pasada = tocar(42, 1, () => ({ mueve: 0.2 }));
  const r = evaluar(pasada);
  assert.ok(cuantas(r, 'tarde') > r.notas.length * 0.8);
  assert.match(explicar(r, pasada.escritas, 60).lineas[0], /tarde/);
  const s = evaluar({ ...pasada, retraso: null });
  assert.equal(s.relativo, true);
  assert.ok(cuantas(s, 'bien') > s.notas.length * 0.9);
  assert.match(explicar(s, pasada.escritas, 60).lineas.at(-1), /parejo/);
});

test('mide la afinación, las notas cortadas y los silencios', () => {
  const desafinada = tocar(42, 1, (e, i) => i === 3 ? { cents: 42 } : {}), r = evaluar(desafinada);
  assert.ok(Math.abs(r.notas[3].afinacion - 42) < 8, `${r.notas[3].afinacion}`);
  assert.equal(r.notas[3].estado, 'bien');
  const larga = desafinada.escritas.findIndex(e => e.larga);
  assert.ok(larga >= 0);
  assert.equal(evaluar(tocar(42, 1, (e, i) => i === larga ? { dura: e.dura * 0.4 } : {})).notas[larga].corta, true);
  const con = tocar(52, 1), antes = con.escritas.findIndex(e => con.silencios.some(s => Math.abs(e.t + e.dura - s.t) < 0.01));
  assert.ok(antes >= 0);
  assert.equal(evaluar(tocar(52, 1, (e, i) => i === antes ? { dura: e.dura + 1 } : {})).invadidos.length, 1);
});

test('si no se oye nada, lo dice sin calificar', () => {
  const pasada = tocar(5, 1, () => ({ calla: true })), r = explicar(evaluar(pasada), pasada.escritas, 60);
  assert.equal(r.valido, false);
});

test('mide el retraso entre el parlante y el micrófono', () => {
  const golpes = [0.1, 1.1, 2.1, 3.1].map((t, i) => ({ t, hz: i ? 3000 : 3900 }));
  const grabar = (retraso, fuerza) => {
    const s = new Float32Array(4 * TASA).map(() => azar() * 0.01);
    for (const g of golpes) for (let k = 0; k < 0.05 * TASA; k++) s[Math.round((g.t + retraso) * TASA) + k] += fuerza * Math.exp(-k / (0.012 * TASA)) * Math.sin((2 * Math.PI * g.hz * k) / TASA);
    return s;
  };
  for (const retraso of [0.02, 0.09, 0.24]) assert.ok(Math.abs(medirRetraso(grabar(retraso, 0.08), TASA, golpes) - retraso) < 0.012);
  assert.equal(medirRetraso(grabar(0.1, 0), TASA, golpes), null);
});
