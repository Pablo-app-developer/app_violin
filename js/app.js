import { CUERDAS, SEMITONOS, centesimas, frecuencia, nombreNota, nota } from './notas.js';
import { mediana } from './detector.js';
import { LECCIONES } from './lecciones.js';
import { cargar, guardar, registrar, resumen } from './progreso.js';
import { BIEN, MAL, dibujarDiapason, dibujarPentagrama, moverPunto } from './dibujo.js';
import * as audio from './audio.js';

const $ = id => document.getElementById(id);
const min = texto => texto.toLowerCase();
const VISTAS = ['afinar', 'practicar', 'progreso'];
const TOLERANCIA_AFINADOR = 5; // centésimas; la de las lecciones la elige la persona
const SOSTENER = 450; // ms que hay que mantener la nota afinada para avanzar

const { ajustes, progreso } = cargar();
let vista = VISTAS.includes(ajustes.vista) ? ajustes.vista : 'afinar';
let leccion = LECCIONES.find(l => l.id === ajustes.leccion) || LECCIONES[0];
let exigencia = [10, 20, 30].includes(ajustes.exigencia) ? ajustes.exigencia : 30;
let la = ajustes.la === 442 ? 442 : 440;

let actual = 0, marcas = [];          // avance en la lección
let fijada = null, detectada = 2;     // cuerda en el afinador (fijada = null: la detecta sola)
let ultimas = [], sostenida = 0, anotada = false;
let ignorarHasta = 0, silencioHasta = 0, ultimaLectura = 0, ultimoSonido = 0;

const objetivo = () => vista === 'practicar' ? leccion.notas[actual] ?? null : nota(fijada ?? detectada, 0);
const tolerancia = () => vista === 'afinar' ? TOLERANCIA_AFINADOR : exigencia;
const persistir = () => guardar({ ajustes: { vista, leccion: leccion.id, exigencia, la }, progreso });

// ---------- Lo que se ve ----------

function decir(texto) {
  if ($('mensaje').textContent !== texto) $('mensaje').textContent = texto;
}

function diapason() {
  dibujarDiapason($('diapason'), {
    objetivo: objetivo(),
    conDedos: vista === 'practicar',
    alTocarCuerda: i => { if (vista === 'afinar') fijarCuerda(i); oir(CUERDAS[i].midi); },
  });
}

const pentagrama = () => dibujarPentagrama($('pentagrama'), leccion.notas, actual, marcas);

function enEspera() {
  const o = objetivo();
  $('nota').textContent = o ? nombreNota(o.midi) : '¡Listo!';
  $('aguja').style.cssText = 'left:50%;opacity:.25';
  moverPunto($('diapason'), null);
  if (!o) decir('Terminaste la lección. Repítela o pasa a la siguiente.');
  else if (vista === 'practicar') decir(`Cuerda ${min(CUERDAS[o.cuerda].nombre)}, ${o.dedo ? `dedo ${o.dedo}` : 'al aire'}.`);
  else decir(audio.escuchando() ? `Toca la cuerda ${min(nombreNota(o.midi))}.` : 'Activa el micrófono y toca una cuerda.');
}

function zonaAfinada() {
  $('zona').style.left = `${50 - tolerancia() * 0.98}%`;
  $('zona').style.width = `${tolerancia() * 1.96}%`;
}

function botonesCuerda() {
  const opciones = [[null, 'Detectar sola'], ...CUERDAS.map((c, i) => [i, c.nombre])];
  $('cuerdas').replaceChildren(...opciones.map(([i, texto]) => {
    const b = document.createElement('button');
    b.textContent = texto;
    b.setAttribute('aria-pressed', fijada === i);
    b.onclick = () => fijarCuerda(i);
    return b;
  }));
}

function listaLecciones() {
  $('lecciones').replaceChildren(...LECCIONES.map(l => {
    const b = document.createElement('button'), detalle = document.createElement('small');
    b.id = `l-${l.id}`;
    b.setAttribute('aria-pressed', l === leccion);
    detalle.textContent = l.detalle;
    b.append(l.titulo + (progreso.terminadas[l.id] ? ' ✓' : ''), detalle);
    b.onclick = () => abrirLeccion(l);
    return b;
  }));
}

function barra(etiqueta, valor, maximo, texto) {
  const fila = document.createElement('div'), a = document.createElement('span'), i = document.createElement('i'), b = document.createElement('span');
  fila.className = 'barra';
  a.textContent = etiqueta;
  i.style.width = `${Math.max(1, (valor / maximo) * 100)}%`;
  b.textContent = texto;
  fila.append(a, i, b);
  return fila;
}

function verProgreso() {
  const notas = resumen(progreso);
  $('sin-datos').hidden = notas.length > 0;
  $('con-datos').hidden = !notas.length;
  if (!notas.length) {
    $('titulo-progreso').textContent = 'Tu progreso empieza con la primera nota';
    return;
  }
  const nombre = v => nombreNota(CUERDAS[v.cuerda].midi + SEMITONOS[v.dedo]);
  const [peor] = notas;
  $('titulo-progreso').textContent =
    `Tu nota más difícil: ${min(nombre(peor))}, ${peor.dedo ? `dedo ${peor.dedo}` : 'al aire'} en la cuerda ${min(CUERDAS[peor.cuerda].nombre)}`;
  $('total').textContent = progreso.total;
  const maximo = Math.max(50, peor.desvio);
  $('por-nota').replaceChildren(...notas.map(v => barra(
    `${nombre(v)} · ${CUERDAS[v.cuerda].nombre} ${v.dedo}`, v.desvio, maximo,
    `${Math.round(v.desvio)}, ${Math.abs(v.tendencia) < 5 ? 'centrada' : v.tendencia > 0 ? 'alta' : 'baja'}`)));
  const dias = Object.entries(progreso.dias).sort().slice(-14)
    .map(([fecha, d]) => ({ fecha: `${fecha.slice(8)}/${fecha.slice(5, 7)}`, desvio: d.abs / d.n, n: d.n }));
  const maximoDia = Math.max(50, ...dias.map(d => d.desvio));
  $('por-dia').replaceChildren(...dias.map(d => barra(d.fecha, d.desvio, maximoDia, `${Math.round(d.desvio)} en ${d.n} notas`)));
}

// ---------- Acciones ----------

function reiniciarEscucha() {
  ultimas = [];
  sostenida = 0;
  anotada = false;
  ignorarHasta = performance.now() + 250;
}

function fijarCuerda(i) {
  fijada = i;
  botonesCuerda();
  reiniciarEscucha();
  diapason();
  enEspera();
}

function abrirLeccion(l) {
  leccion = l;
  actual = 0;
  marcas = [];
  $('titulo-leccion').textContent = l.titulo;
  $('consejo').textContent = l.consejo;
  listaLecciones();
  reiniciarEscucha();
  pentagrama();
  diapason();
  enEspera();
  persistir();
}

function avanzar(afinada) {
  marcas[actual++] = afinada;
  if (actual >= leccion.notas.length) {
    if (marcas.every(Boolean)) progreso.terminadas[leccion.id] = true;
    listaLecciones();
    persistir();
  }
  reiniciarEscucha();
  pentagrama();
  diapason();
  enEspera();
}

function abrirVista(v) {
  vista = v;
  for (const x of VISTAS) {
    $(`vista-${x}`).hidden = x !== v;
    $(`ir-${x}`).setAttribute('aria-pressed', x === v);
  }
  $('tablero').hidden = $('escucha').hidden = v === 'progreso';
  $('campo-exigencia').hidden = v === 'afinar';
  zonaAfinada();
  reiniciarEscucha();
  if (v === 'progreso') verProgreso();
  else {
    diapason();
    if (v === 'practicar') pentagrama();
    enEspera();
  }
  persistir();
}

function oir(midi) {
  silencioHasta = performance.now() + audio.tocar(frecuencia(midi, la));
}

// ---------- Escuchar el violín ----------

function alOir(hz) {
  const ahora = performance.now(), dt = Math.min(ahora - ultimaLectura, 120);
  ultimaLectura = ahora;
  if (vista === 'progreso') return;
  if (ahora < silencioHasta) { ultimas = []; return; }
  if (!hz) {
    ultimas = [];
    if (ultimoSonido && ahora - ultimoSonido > 700) { ultimoSonido = 0; sostenida = 0; enEspera(); }
    return;
  }
  ultimoSonido = ahora;
  ultimas.push(hz);
  if (ultimas.length > 5) ultimas.shift();
  if (ultimas.length < 3) return;
  hz = mediana(ultimas);

  if (vista === 'afinar' && fijada === null) {
    const lejos = CUERDAS.map(c => Math.abs(centesimas(hz, c.midi, la)));
    const cercana = lejos.indexOf(Math.min(...lejos));
    if (cercana !== detectada) { detectada = cercana; diapason(); }
  }

  const o = objetivo();
  if (!o || ahora < ignorarHasta) return;
  // Al cambiar de nota, la anterior sigue sonando un momento: no cuenta como error.
  const previa = vista === 'practicar' ? leccion.notas[actual - 1] : null;
  if (previa && previa.midi !== o.midi && !anotada && Math.abs(centesimas(hz, previa.midi, la)) < 40) return;

  const desvio = centesimas(hz, o.midi, la), afinada = Math.abs(desvio) <= tolerancia();
  $('nota').textContent = nombreNota(o.midi);
  $('aguja').style.cssText = `left:${50 + Math.max(-50, Math.min(50, desvio)) * 0.98}%;opacity:1;background:${afinada ? BIEN : MAL}`;
  moverPunto($('diapason'), hz, o, afinada, la);

  if (vista === 'practicar') {
    const estable = ultimas.length === 5 && 1200 * Math.log2(Math.max(...ultimas) / Math.min(...ultimas)) < 25;
    if (!anotada && estable && Math.abs(desvio) < 120) {
      anotada = true;
      registrar(progreso, o, desvio);
      persistir();
    }
    sostenida = afinada ? sostenida + dt : Math.abs(desvio) > 150 ? 0 : Math.max(0, sostenida - dt);
  }
  decir(consejo(hz, o, desvio, afinada));
  if (vista === 'practicar' && sostenida > SOSTENER) avanzar(true);
}

function consejo(hz, o, desvio, afinada) {
  const alta = desvio > 0;
  if (afinada) return vista === 'afinar' ? '¡Afinada! Pasa a la siguiente cuerda.' : '¡Afinado! Sostenla.';
  if (Math.abs(desvio) > 150) {
    if (vista === 'afinar') return alta ? 'Está muy alta: afloja la clavija poco a poco.' : 'Está muy baja: sube con la clavija, despacio.';
    const suena = nombreNota(Math.round(69 + 12 * Math.log2(hz / la)));
    return `Suena ${min(suena)} y buscamos ${min(nombreNota(o.midi))}. Revisa cuerda y dedo.`;
  }
  const cuanto = Math.abs(desvio) > 45 ? '' : 'un poquito ';
  if (o.dedo) return `Está ${cuanto}${alta ? 'alta: corre el dedo hacia la voluta.' : 'baja: corre el dedo hacia el puente.'}`;
  return `Está ${cuanto}${alta ? 'alta: afloja la cuerda.' : 'baja: aprieta la cuerda.'}`;
}

function apagarMicrofono() {
  audio.apagar();
  $('microfono').textContent = 'Activar micrófono';
  $('microfono').classList.add('principal');
  if (vista !== 'progreso') enEspera();
}

const ERRORES = {
  NotFoundError: 'No encontré ningún micrófono. Conecta uno y vuelve a intentarlo.',
  NotAllowedError: 'El navegador no dio permiso para usar el micrófono. Actívalo con el candado junto a la dirección y vuelve a intentarlo.',
  SecurityError: 'El micrófono solo funciona en http://localhost o en una dirección https.',
};

async function alternarMicrofono() {
  if (audio.escuchando()) return apagarMicrofono();
  $('aviso').hidden = true;
  $('microfono').disabled = true;
  try {
    await audio.encender(alOir, apagarMicrofono);
    $('microfono').textContent = 'Escuchando. Apagar';
    $('microfono').classList.remove('principal');
    reiniciarEscucha();
    enEspera();
  } catch (e) {
    audio.apagar();
    $('aviso').textContent = (ERRORES[e?.name] || 'No pude abrir el micrófono. Revisa que otra aplicación no lo esté usando.') +
      ' Mientras tanto puedes oír las notas y recorrer la lección con «Saltar nota».';
    $('aviso').hidden = false;
  } finally {
    $('microfono').disabled = false;
  }
}

// ---------- Inicio ----------

for (const v of VISTAS) $(`ir-${v}`).onclick = () => abrirVista(v);
$('microfono').onclick = alternarMicrofono;
$('oir').onclick = () => { const o = objetivo(); if (o) oir(o.midi); };
$('repetir').onclick = () => abrirLeccion(leccion);
$('saltar').onclick = () => { if (objetivo()) avanzar(false); };
$('exigencia').value = exigencia;
$('exigencia').onchange = e => { exigencia = Number(e.target.value); zonaAfinada(); persistir(); };
$('la').value = la;
$('la').onchange = e => { la = Number(e.target.value); persistir(); };

botonesCuerda();
abrirLeccion(leccion);
abrirVista(vista);
new ResizeObserver(() => {
  if (vista === 'progreso') return;
  diapason();
  if (vista === 'practicar') pentagrama();
}).observe($('diapason'));
