import { CUERDAS, centesimas, frecuencia, juntas, nombreDe, nombreNota, nota } from './notas.js';
import { mediana } from './detector.js';
import { LECCIONES } from './lecciones.js';
import { CANCIONES, deCorrido, ejercicio, recorrido } from './metodo.js';
import { CLASES } from './clases.js';
import { LAMINAS } from './laminas.js';
import { cargar, fechaLocal, guardar, normalizar, registrar, resumen } from './progreso.js';
import { abrirNube, subir } from './nube.js';
import { BIEN, MAL, dibujarDiapason, dibujarPentagrama, moverPunto } from './dibujo.js';
import * as audio from './audio.js';

const $ = id => document.getElementById(id);
const min = texto => texto.toLowerCase();
const VISTAS = ['clase', 'afinar', 'practicar', 'progreso'];
const TOLERANCIA_AFINADOR = 5; // centésimas; la de las lecciones la elige la persona
const SOSTENER = 450; // ms que hay que mantener la nota afinada para avanzar
const ARCADA = 3000;  // ms de sonido limpio y seguido que cuentan como una arcada

let { ajustes, progreso } = cargar();

/** En Practicar también se pueden abrir las canciones de las clases. */
const PARA_PRACTICAR = [...LECCIONES, ...CANCIONES.map(c => {
  const suya = CLASES.find(x => x.pasos.some(p => p.ejercicio === c.id));
  return {
    id: c.id, titulo: c.titulo, detalle: `Canción de la ${suya.titulo.split(':')[0].toLowerCase()}`, notas: c.notas, pieza: c,
    consejo: `${c.aire}. En la ${suya.titulo.split(':')[0].toLowerCase()} puedes oírla y tocarla con acompañamiento.`,
  };
})];
let vista = VISTAS.includes(ajustes.vista) ? ajustes.vista : 'clase';
let leccion = PARA_PRACTICAR.find(l => l.id === ajustes.leccion) || LECCIONES[0];
let exigencia = [10, 20, 30].includes(ajustes.exigencia) ? ajustes.exigencia : 30;
let la = ajustes.la === 442 ? 442 : 440;

let clase = CLASES.find(c => c.id === ajustes.clase) || CLASES.find(c => !progreso.clases[c.id]) || CLASES[0];
let fase = 'portada';                 // portada, paso o final
let paso = Number.isInteger(ajustes.paso) && clase.pasos[ajustes.paso] ? ajustes.paso : 0;
let logrado = false, afinadas = new Set(), arcadas = 0, limpia = 0;
let restante = 0, corriendo = false, ultimoTic = 0, inicioPaso = 0;

let serie = leccion.notas;            // notas que se están tocando, en una lección o en una clase
let pieza = null;                     // ejercicio del libro, si la serie viene de uno
let musica = null;                    // reproducción en curso
let actual = 0, marcas = [];          // avance en la serie
let limite = serie.length;            // dónde termina lo que se practica: un tramo o la serie completa
let fijada = null, detectada = 2;     // cuerda en el afinador (fijada = null: la detecta sola)
let ultimas = [], sostenida = 0, anotada = false;
let ignorarHasta = 0, silencioHasta = 0, ultimaLectura = 0, ultimoSonido = 0;

const pasoActual = () => clase.pasos[paso];
/** Qué se hace con el micrófono: afinar, serie, arcadas, o nada. */
function modo() {
  if (vista === 'clase') return fase === 'paso' && !['leer', 'duo'].includes(pasoActual().tipo) ? pasoActual().tipo : null;
  return { afinar: 'afinar', practicar: 'serie' }[vista] ?? null;
}
function objetivo() {
  if (modo() === 'serie') return actual < limite ? serie[actual] : null;
  return nota(modo() === 'arcadas' ? pasoActual().cuerda : fijada ?? detectada, 0);
}
const tolerancia = () => modo() === 'afinar' ? TOLERANCIA_AFINADOR : vista === 'clase' ? 30 : exigencia;
function persistir() {
  guardar({ ajustes: { vista, leccion: leccion.id, exigencia, la, clase: clase.id, paso }, progreso });
  subir(progreso);
}

// ---------- Lo que se ve ----------

function decir(texto) {
  if ($('mensaje').textContent !== texto) $('mensaje').textContent = texto;
}

/** En una clase, solo las posiciones que se usan; en Practicar, toda la mano. */
function dedosVisibles() {
  if (modo() !== 'serie') return [];
  const usadas = [...new Map(serie.flatMap(juntas).map(n => [n.midi + '-' + n.cuerda, n])).values()];
  if (vista === 'clase') return usadas;
  return [...usadas, ...CUERDAS.flatMap((_, c) => [1, 2, 3].map(d => nota(c, d)))
    .filter(n => !usadas.some(u => u.cuerda === n.cuerda && u.dedo === n.dedo))];
}

function diapason() {
  dibujarDiapason($('diapason'), {
    objetivo: objetivo(),
    dedos: dedosVisibles(),
    alTocarCuerda: i => { if (vista === 'afinar') fijarCuerda(i); oir(CUERDAS[i].midi); },
  });
}

const nombreJuntas = o => juntas(o).map(nombreDe).join(' + ');
const dondeVa = (n, junta) => min(CUERDAS[n.cuerda].nombre) + (junta ? n.dedo ? ` con el ${n.dedo}` : ' al aire' : n.dedo ? `, dedo ${n.dedo}` : ', al aire');

const pentagrama = () => dibujarPentagrama($(vista === 'clase' ? 'pentagrama-clase' : 'pentagrama'), serie, actual, marcas, pieza);

function enEspera() {
  const o = objetivo();
  $('nota').textContent = o ? nombreJuntas(o) : '¡Listo!';
  $('nota').classList.toggle('doble', Boolean(o?.notas));
  $('aguja').style.cssText = 'left:50%;opacity:.25';
  moverPunto($('diapason'), null);
  if (!o) decir(vista === 'clase' ? 'Muy bien. Pasa al siguiente paso.' : 'Terminaste la lección. Repítela o pasa a la siguiente.');
  else if (modo() === 'arcadas') decir(logrado ? 'Muy bien. Pasa al siguiente paso o sigue practicando.' : audio.escuchando() ? `Van ${arcadas} de ${pasoActual().cantidad}. Arco lento y parejo.` : 'Activa el micrófono para contar tus arcadas.');
  else if (modo() === 'afinar' && logrado) decir('Las cuatro cuerdas están afinadas. Pasa al siguiente paso.');
  else if (modo() === 'serie') decir(o.notas ? `A la vez: ${o.notas.map(n => dondeVa(n, true)).join(' y ')}.` : `Cuerda ${dondeVa(o)}.`);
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
  $('lecciones').replaceChildren(...PARA_PRACTICAR.map(l => {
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
  const nombre = v => nombreDe({ ...v, midi: CUERDAS[v.cuerda].midi + v.semitonos });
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
  serie = l.notas;
  limite = serie.length;
  pieza = l.pieza || null;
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
  if (actual >= limite) {
    const id = vista === 'clase' ? pasoActual().leccion : leccion.id;
    if (id && marcas.every(Boolean)) progreso.terminadas[id] = true;
    if (vista === 'clase') lograr();
    else listaLecciones();
    persistir();
  }
  reiniciarEscucha();
  pentagrama();
  diapason();
  enEspera();
}

function abrirVista(v) {
  vista = v;
  callar();
  pararMusica();
  for (const x of VISTAS) {
    $(`vista-${x}`).hidden = x !== v;
    $(`ir-${x}`).setAttribute('aria-pressed', x === v);
  }
  if (v === 'practicar') return prepararEscucha(), abrirLeccion(leccion);
  if (v === 'clase') verClase();
  else prepararEscucha();
  if (v === 'progreso') verProgreso();
  persistir();
}

/** Muestra el diapasón y la aguja solo cuando hacen falta. */
function prepararEscucha() {
  $('escucha').hidden = !modo();
  // Con cuerdas al aire el diapasón no aporta; en el celular aleja el micrófono.
  const sinDedos = vista === 'clase' && (modo() === 'arcadas' || modo() === 'serie' && serie.every(n => juntas(n).every(m => !m.dedo)));
  $('tablero').hidden = !modo() || sinDedos;
  $('campo-exigencia').hidden = vista !== 'practicar';
  zonaAfinada();
  reiniciarEscucha();
  if (!modo()) return;
  diapason();
  enEspera();
}

// ---------- Clase guiada ----------

const lista = (id, textos) => $(id).replaceChildren(...textos.map(t => {
  const li = document.createElement('li');
  li.textContent = t;
  return li;
}));

function verClase() {
  for (const f of ['portada', 'paso', 'final']) $(`clase-${f}`).hidden = fase !== f;
  corriendo = false;
  callar();
  pararMusica();
  if (fase === 'portada') {
    $('clase-titulo').textContent = clase.titulo;
    $('clase-meta').textContent = clase.meta;
    $('clase-necesitas').textContent = clase.necesitas;
    $('clase-duracion').textContent = `${clase.pasos.length} pasos, ${clase.pasos.reduce((t, p) => t + p.minutos, 0)} minutos`;
    $('empezar').textContent = paso ? `Continuar en el paso ${paso + 1}` : progreso.clases[clase.id] ? 'Repetir la clase' : 'Empezar la clase';
    $('desde-cero').hidden = !paso;
    listaClases();
    prepararEscucha();
  } else if (fase === 'final') {
    $('final-titulo').textContent = `Terminaste la ${clase.titulo.split(':')[0].toLowerCase()}`;
    lista('tarea', clase.tarea);
    prepararEscucha();
  } else abrirPaso(paso);
}

// Grupos de la lista: primera clase de cada uno y su nombre
const GRUPOS = [[1, 'Primeros dedos y canciones'], [19, 'Tonalidades y ritmos nuevos'], [40, 'Piezas largas']];

function listaClases() {
  const botones = CLASES.map(c => {
    const b = document.createElement('button');
    b.id = `c-${c.id}`;
    b.setAttribute('aria-pressed', c === clase);
    const detalle = document.createElement('small');
    detalle.textContent = c.detalle;
    b.append(c.titulo + (progreso.clases[c.id] ? ' ✓' : ''), detalle);
    b.onclick = () => { if (c !== clase) elegirClase(c); };
    return b;
  });
  $('clases').replaceChildren(...GRUPOS.map(([desde, nombre], i) => {
    const hasta = (GRUPOS[i + 1]?.[0] ?? CLASES.length + 1) - 1, actual = CLASES.indexOf(clase) + 1;
    const grupo = document.createElement('details'), titulo = document.createElement('summary'), rejilla = document.createElement('div');
    titulo.textContent = `Clases ${desde} a ${hasta}: ${min(nombre)}`;
    grupo.open = actual >= desde && actual <= hasta;
    rejilla.append(...botones.slice(desde - 1, hasta));
    grupo.append(titulo, rejilla);
    return grupo;
  }));
}

function elegirClase(c) {
  clase = c;
  paso = 0;
  verClase();
  persistir();
  $('vista-clase').scrollIntoView({ block: 'start' });
}

function abrirPaso(i) {
  paso = i;
  const p = pasoActual();
  logrado = false;
  afinadas = new Set();
  arcadas = limpia = 0;
  fijada = null;
  pararMusica();
  if (p.tipo === 'serie' || p.tipo === 'duo') {
    pieza = ejercicio(p.ejercicio ?? p.ejercicios?.[0]) || null;
    serie = pieza?.notas || LECCIONES.find(l => l.id === p.leccion).notas;
    marcas = [];
    actual = p.tramo?.[0] > 1 ? serie.findIndex(n => pieza.numeros[n.compas] >= p.tramo[0]) : 0;
    limite = p.tramo ? serie.findLastIndex(n => pieza.numeros[n.compas] <= p.tramo[1]) + 1 : serie.length;
  }
  $('libro').hidden = !p.libro;
  $('libro-texto').textContent = p.libro || '';
  $('musica').hidden = !p.ejercicio && !p.ejercicios;
  $('solo-maestro').hidden = p.tipo !== 'duo';
  $('oir-ejercicio').textContent = pieza?.maestro.length ? 'Oír las dos voces' : 'Oírlo';
  $('cuales').replaceChildren(...(p.ejercicios || []).map(n => {
    const b = document.createElement('button');
    b.textContent = ejercicio(n).titulo;
    b.setAttribute('aria-pressed', n === pieza.id);
    b.onclick = () => {
      pararMusica();
      pieza = ejercicio(n);
      serie = pieza.notas;
      limite = serie.length;
      actual = 0;
      $('aire').textContent = pieza.aire;
      for (const x of $('cuales').children) x.setAttribute('aria-pressed', x === b);
      pentagrama();
    };
    return b;
  }));
  callar();
  $('paso-numero').textContent = `Paso ${i + 1} de ${clase.pasos.length}`;
  $('avance').replaceChildren(...clase.pasos.map((_, k) => {
    const s = document.createElement('span');
    s.className = k < i ? 'hecho' : k === i ? 'este' : '';
    return s;
  }));
  $('paso-titulo').textContent = p.titulo;
  lista('paso-texto', p.texto);
  const lamina = LAMINAS[p.lamina];
  $('lamina').hidden = !lamina;
  $('lamina').innerHTML = lamina?.svg || ''; // dibujos propios de laminas.js
  $('lamina').setAttribute('aria-label', lamina?.alt || '');
  $('caja-pentagrama-clase').hidden = !['serie', 'duo'].includes(p.tipo);
  $('guia-arco').hidden = p.tipo !== 'arcadas';
  $('atras').disabled = i === 0;
  $('aire').textContent = pieza && ['serie', 'duo'].includes(p.tipo) ? pieza.aire : '';
  $('siguiente').textContent = i === clase.pasos.length - 1 ? 'Terminar la clase' : 'Siguiente paso';
  $('siguiente').classList.toggle('principal', ['leer', 'duo'].includes(p.tipo));
  restante = p.minutos * 60;
  corriendo = true;
  ultimoTic = inicioPaso = performance.now();
  reloj();
  verLogros();
  prepararEscucha();
  if (['serie', 'duo'].includes(p.tipo)) pentagrama();
  persistir();
}

function irAPaso(i) {
  if (i >= clase.pasos.length) {
    progreso.clases[clase.id] = fechaLocal();
    paso = 0;
    fase = 'final';
    if (audio.escuchando()) apagarMicrofono();
    verClase();
    persistir();
  } else abrirPaso(i);
  $('vista-clase').scrollIntoView({ block: 'start' });
}

/** Toca el ejercicio del paso. Con el alumno callado, cuenta un compás y hace las repeticiones. */
function tocarPieza(soloMaestro) {
  pararMusica();
  const negra = 60 / Number($('tempo').value), { pulso } = pieza;
  const tramosPieza = soloMaestro ? recorrido(pieza) : deCorrido(pieza, pasoActual().tramo);
  // Compás de entrada: en 2/4 se cuentan dos. La anacrusa ocupa el final de la cuenta.
  const cuenta = soloMaestro ? (pieza.porCompas < 3 && pulso === 1 ? 2 : 1) * pieza.porCompas - pieza.anacrusa : 0;
  const notas = [], tramos = [];
  for (let t = 0; t < cuenta; t += pulso) notas.push({ hz: 1320, inicio: t, dura: 0.12, fuerza: 0.12 });
  let total = cuenta;
  for (const p of tramosPieza) {
    const mueve = total - p.inicio, suya = n => !n.silencio && !n.sigue && n.inicio > p.inicio - 1e-6 && n.inicio < p.inicio + p.largo - 1e-6;
    tramos.push({ desde: total, mueve });
    for (const n of pieza.maestro.filter(suya)) for (const m of n.midis) {
      notas.push({ hz: frecuencia(m, la), inicio: n.inicio + mueve, dura: n.suena, fuerza: soloMaestro ? 0.11 : 0.05 });
    }
    if (!soloMaestro) for (const n of pieza.alumno.filter(suya)) for (const m of juntas(n)) {
      notas.push({ hz: frecuencia(m.midi, la), inicio: n.inicio + mueve, dura: n.suena, fuerza: n.notas ? 0.1 : 0.15 });
    }
    total += p.largo;
  }
  audio.tocarNotas(notas, negra);
  const inicio = performance.now() + 100;
  musica = { actual, marcas };
  marcas = [];
  $('parar-musica').hidden = false;
  musica.reloj = setInterval(() => {
    const t = (performance.now() - inicio) / 1000 / negra;
    if (t >= total) return pararMusica();
    const tiempo = Math.max(0, t) - (tramos.findLast(x => x.desde <= t) || tramos[0]).mueve;
    const i = t < cuenta ? 0 : Math.max(0, serie.findLastIndex(n => n.inicio <= tiempo + 1e-6));
    $('conteo').textContent = cuenta && t < cuenta
      ? `Entras en ${Math.ceil((cuenta - Math.max(0, t)) / pulso)}`
      : `Compás ${pieza.numeros[pieza.alumno.findLast(n => n.inicio <= tiempo + 1e-6).compas] || 1} de ${pieza.numeros.at(-1)}`;
    if (i !== actual) { actual = i; pentagrama(); }
  }, 40);
}

function pararMusica() {
  $('parar-musica').hidden = true;
  $('conteo').textContent = '';
  if (!musica) return;
  clearInterval(musica.reloj);
  ({ actual, marcas } = musica); // vuelve a donde iba la práctica
  musica = null;
  audio.callarNotas();
  reiniciarEscucha();
  silencioHasta = performance.now() + 300;
  pentagrama();
}

function verLogros() {
  const p = pasoActual();
  $('logros').hidden = !['afinar', 'arcadas'].includes(p.tipo);
  const marcas = p.tipo === 'afinar'
    ? CUERDAS.map((c, i) => [c.nombre, afinadas.has(i)])
    : Array.from({ length: p.cantidad || 0 }, (_, i) => [i + 1, i < arcadas]);
  $('logros').replaceChildren(...marcas.map(([t, listo]) => {
    const s = document.createElement('span');
    s.textContent = t + (listo && p.tipo === 'afinar' ? ' ✓' : '');
    s.className = listo ? 'listo' : '';
    return s;
  }));
}

function lograr() {
  logrado = true;
  $('siguiente').classList.add('principal');
}

function reloj() {
  const ahora = performance.now();
  if (corriendo) restante = Math.max(0, restante - (ahora - ultimoTic) / 1000);
  ultimoTic = ahora;
  const s = Math.ceil(restante);
  $('reloj').textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Tiempo cumplido';
  $('pausa').textContent = corriendo ? 'Pausar' : 'Seguir';
  $('pausa').hidden = !s;
  if (pasoActual().tipo === 'arcadas' && corriendo) {
    const t = Math.floor((ahora - inicioPaso) / 1000) % 8;
    $('guia-texto').textContent = `${t < 4 ? 'Abajo' : 'Arriba'} ${t % 4 + 1}`;
    $('guia-punto').style.left = `${t < 4 ? (t + 1) * 25 : 100 - (t - 3) * 25}%`;
  }
}
setInterval(() => { if (vista === 'clase' && fase === 'paso') reloj(); }, 200);

const voz = window.speechSynthesis;
let hablando = false;
function callar() {
  voz?.cancel();
  if (hablando) silencioHasta = performance.now() + 300;
  hablando = false;
  $('leer').textContent = 'Leer en voz alta';
}
function leerPaso() {
  if (hablando) return callar();
  pararMusica();
  const p = pasoActual(), frase = new SpeechSynthesisUtterance([p.titulo, ...(p.libro ? [`Dice el libro: ${p.libro}`] : []), ...p.texto].join('. '));
  frase.lang = 'es-CO';
  frase.rate = 0.95;
  frase.onend = frase.onerror = () => { if (hablando) callar(); };
  hablando = true;
  $('leer').textContent = 'Parar la voz';
  voz.speak(frase);
}

function oir(...midis) {
  for (const m of midis) silencioHasta = performance.now() + audio.tocar(frecuencia(m, la));
}

// ---------- Escuchar el violín ----------

function alOir(hz) {
  const ahora = performance.now(), dt = Math.min(ahora - ultimaLectura, 120);
  ultimaLectura = ahora;
  if (!modo()) return;
  if (hablando || musica || ahora < silencioHasta) { ultimas = []; return; }
  if (modo() === 'serie' && objetivo()?.notas) return alOirDoble(objetivo(), ahora, dt);
  if (!hz) {
    ultimas = [];
    if (ahora - ultimoSonido > 200) limpia = 0; // la arcada se cortó
    if (ultimoSonido && ahora - ultimoSonido > 700) { ultimoSonido = 0; sostenida = 0; enEspera(); }
    return;
  }
  ultimoSonido = ahora;
  ultimas.push(hz);
  if (ultimas.length > 5) ultimas.shift();
  if (ultimas.length < 3) return;
  hz = mediana(ultimas);

  if (modo() === 'afinar' && fijada === null) {
    const lejos = CUERDAS.map(c => Math.abs(centesimas(hz, c.midi, la)));
    const cercana = lejos.indexOf(Math.min(...lejos));
    if (cercana !== detectada) { detectada = cercana; diapason(); }
  }

  const o = objetivo();
  if (!o || ahora < ignorarHasta) return;
  // Al cambiar de nota, la anterior sigue sonando un momento: no cuenta como error.
  const previa = modo() === 'serie' ? serie[actual - 1] : null;
  if (previa && !previa.notas && previa.midi !== o.midi && !anotada && Math.abs(centesimas(hz, previa.midi, la)) < 40) return;

  const desvio = centesimas(hz, o.midi, la), afinada = Math.abs(desvio) <= tolerancia();
  $('nota').textContent = nombreDe(o);
  $('aguja').style.cssText = `left:${50 + Math.max(-50, Math.min(50, desvio)) * 0.98}%;opacity:1;background:${afinada ? BIEN : MAL}`;
  moverPunto($('diapason'), hz, o, afinada, la);

  if (modo() === 'arcadas') return contarArcada(dt, desvio);
  if (modo() === 'afinar' && vista === 'clase') {
    sostenida = afinada ? sostenida + dt : 0;
    if (sostenida > 800 && !afinadas.has(o.cuerda)) {
      afinadas.add(o.cuerda);
      if (afinadas.size === 4) lograr();
      verLogros();
    }
  }
  if (modo() === 'serie') {
    const estable = ultimas.length === 5 && 1200 * Math.log2(Math.max(...ultimas) / Math.min(...ultimas)) < 25;
    if (!anotada && estable && Math.abs(desvio) < 120) {
      anotada = true;
      registrar(progreso, o, desvio);
      persistir();
    }
    sostenida = afinada ? sostenida + dt : Math.abs(desvio) > 150 ? 0 : Math.max(0, sostenida - dt);
  }
  decir(consejo(hz, o, desvio, afinada));
  if (modo() === 'serie' && sostenida > SOSTENER) avanzar(true);
}

let sinUna = 0; // cuánto lleva sonando una sola de las dos; entre un acorde y otro es normal

/** Doble cuerda: deben sonar las dos notas, cada una afinada. */
function alOirDoble(o, ahora, dt) {
  const desvios = audio.oirJuntas(o.notas.map(n => frecuencia(n.midi, la)));
  if (!desvios) {
    if (ultimoSonido && ahora - ultimoSonido > 700) { ultimoSonido = 0; sostenida = 0; enEspera(); }
    return;
  }
  ultimoSonido = ahora;
  if (ahora < ignorarHasta) return;
  const falta = desvios.indexOf(null);
  if (falta >= 0) {
    sostenida = Math.max(0, sostenida - dt);
    sinUna += dt;
    if (sinUna > 350 && desvios[1 - falta] !== null) decir(`Falta la cuerda ${min(CUERDAS[o.notas[falta].cuerda].nombre)}: apoya el arco en las dos.`);
    return;
  }
  sinUna = 0;
  const peor = Math.abs(desvios[0]) > Math.abs(desvios[1]) ? 0 : 1, desvio = desvios[peor], afinada = Math.abs(desvio) <= tolerancia();
  $('aguja').style.cssText = `left:${50 + Math.max(-50, Math.min(50, desvio)) * 0.98}%;opacity:1;background:${afinada ? BIEN : MAL}`;
  sostenida = afinada ? sostenida + dt : Math.max(0, sostenida - dt);
  if (!anotada && sostenida > 150) {
    anotada = true;
    o.notas.forEach((n, i) => { if (n.dedo) registrar(progreso, n, desvios[i]); });
    persistir();
  }
  decir(afinada ? '¡Suenan las dos! Sostenlas.' : `${nombreDe(o.notas[peor])}: ${min(consejo(0, o.notas[peor], desvio, false))}`);
  if (sostenida > SOSTENER) avanzar(true);
}

/** Cuenta el sonido claro y continuo: un chillido o un roce no dan una nota reconocible. */
function contarArcada(dt, desvio) {
  if (Math.abs(desvio) > 150) {
    limpia = 0;
    return decir('Suena otra cuerda. Ajusta la altura del codo.');
  }
  limpia += dt;
  if (limpia >= ARCADA) {
    limpia = 0;
    arcadas++;
    if (arcadas === pasoActual().cantidad) lograr();
    verLogros();
  }
  const total = pasoActual().cantidad;
  decir(arcadas >= total ? `¡Lograste las ${total}! Pasa al siguiente paso o sigue practicando.` : `Van ${arcadas} de ${total}. Sigue parejo.`);
}

function consejo(hz, o, desvio, afinada) {
  const alta = desvio > 0;
  if (afinada) return modo() === 'afinar' ? (logrado ? 'Las cuatro cuerdas están afinadas.' : '¡Afinada! Pasa a la siguiente cuerda.') : '¡Afinado! Sostenla.';
  if (Math.abs(desvio) > 150) {
    if (modo() === 'afinar') return alta ? 'Está muy alta: afloja la clavija poco a poco.' : 'Está muy baja: sube con la clavija, despacio.';
    const suena = nombreNota(Math.round(69 + 12 * Math.log2(hz / la)));
    return `Suena ${min(suena)} y buscamos ${min(nombreDe(o))}. Revisa cuerda y dedo.`;
  }
  const cuanto = Math.abs(desvio) > 45 ? '' : 'un poquito ';
  if (o.dedo) return `Está ${cuanto}${alta ? 'alta: corre el dedo hacia la voluta.' : 'baja: corre el dedo hacia el puente.'}`;
  return `Está ${cuanto}${alta ? 'alta: afloja la cuerda.' : 'baja: aprieta la cuerda.'}`;
}

function apagarMicrofono() {
  audio.apagar();
  $('microfono').textContent = 'Activar micrófono';
  $('microfono').classList.add('principal');
  if (modo()) enEspera();
}

const ERRORES = {
  NotFoundError: 'No encontré ningún micrófono. Conecta uno y vuelve a intentarlo.',
  NotAllowedError: 'El navegador no dio permiso para usar el micrófono. Si acabas de aceptarlo, pulsa otra vez. Si abriste la app dentro de Claude, ábrela en Chrome.',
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
$('empezar').onclick = () => { fase = 'paso'; verClase(); };
$('desde-cero').onclick = () => { paso = 0; fase = 'paso'; verClase(); };
$('siguiente').onclick = () => irAPaso(paso + 1);
$('atras').onclick = () => irAPaso(paso - 1);
$('salir').onclick = () => { fase = 'portada'; if (audio.escuchando()) apagarMicrofono(); verClase(); };
$('volver').onclick = () => { fase = 'portada'; elegirClase(CLASES[CLASES.indexOf(clase) + 1] || clase); };
$('oir-ejercicio').onclick = () => { callar(); tocarPieza(false); };
$('solo-maestro').onclick = () => { callar(); tocarPieza(true); };
$('parar-musica').onclick = pararMusica;
$('tempo').onchange = pararMusica;
$('pausa').onclick = () => { corriendo = !corriendo; reloj(); };
$('leer').hidden = !voz;
$('leer').onclick = leerPaso;
$('oir').onclick = () => { pararMusica(); const o = objetivo(); if (o) oir(...juntas(o).map(n => n.midi)); };
$('repetir').onclick = () => abrirLeccion(leccion);
$('saltar').onclick = () => { if (objetivo()) avanzar(false); };
$('exigencia').value = exigencia;
$('exigencia').onchange = e => { exigencia = Number(e.target.value); zonaAfinada(); persistir(); };
$('la').value = la;
$('la').onchange = e => { la = Number(e.target.value); persistir(); };

botonesCuerda();
listaLecciones();
abrirVista(vista);
new ResizeObserver(() => {
  if (vista === 'clase' && fase === 'paso' && pasoActual().tipo === 'duo') pentagrama();
  if (!modo()) return;
  diapason();
  if (modo() === 'serie') pentagrama();
}).observe(document.querySelector('header'));

abrirNube().then(guardado => {
  if (guardado === undefined) return;
  $('donde').textContent = 'Tu progreso se guarda en privado con tu cuenta.';
  const nube = normalizar(guardado);
  if (nube.total > progreso.total || Object.keys(nube.clases).length > Object.keys(progreso.clases).length) {
    progreso = nube;
    listaLecciones();
    if (vista === 'progreso') verProgreso();
    if (vista === 'clase' && fase === 'portada') verClase();
  }
  if (progreso.total || Object.keys(progreso.clases).length) persistir();
});
