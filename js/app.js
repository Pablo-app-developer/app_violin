import { CUERDAS, SEMITONOS, centesimas, frecuencia, juntas, nombreDe, nombreNota, nota, semitonosDe } from './notas.js';
import { mediana } from './detector.js';
import { LECCIONES } from './lecciones.js';
import { CANCIONES, deCorrido, ejercicio, recorrido } from './metodo.js';
import { CLASES } from './clases.js';
import { LAMINAS, laminaGuias } from './laminas.js';
import { TONALIDADES, corrida, dondeCae, manoEn } from './guias.js';
import { consejoAfinador } from './afinador.js';
import { avanceMasNuevo, cargar, fechaLocal, guardar, normalizar, registrar, registrarRitmo, resumen } from './progreso.js';
import { evaluar, explicar, medirRetraso } from './ritmo.js';
import { cuidarPantalla, pantallaNegada } from './pantalla.js';
import { abrirNube, subir } from './nube.js';
import { BIEN, MAL, dibujarDiapason, dibujarPentagrama, moverPunto } from './dibujo.js';
import * as audio from './audio.js';

const $ = id => document.getElementById(id);
const min = texto => texto.toLowerCase();
const VISTAS = ['clase', 'dedos', 'afinar', 'practicar', 'progreso'];
const TOLERANCIA_AFINADOR = 5; // centésimas; la de las lecciones la elige la persona
const SOSTENER = 450; // ms que hay que mantener la nota afinada para avanzar
const ARCADA = 3000;  // ms de sonido limpio y seguido que cuentan como una arcada

let { ajustes, progreso } = cargar();

/** En Practicar también se pueden abrir las canciones de las clases. */
const PARA_PRACTICAR = [...LECCIONES, ...CANCIONES.map(c => {
  const suya = CLASES.find(x => x.pasos.some(p => p.ejercicio === c.id));
  return {
    id: c.id, titulo: c.titulo, detalle: `Canción de la ${suya.titulo.split(':')[0].toLowerCase()}`, notas: c.notas, pieza: c,
    consejo: `${c.aire}. En la ${suya.titulo.split(':')[0].toLowerCase()} puedes tocarla con acompañamiento.`,
  };
})];
let vista = VISTAS.includes(ajustes.vista) ? ajustes.vista : 'clase';
let leccion = PARA_PRACTICAR.find(l => l.id === ajustes.leccion) || LECCIONES[0];
let exigencia = [10, 20, 30].includes(ajustes.exigencia) ? ajustes.exigencia : 30;
let la = ajustes.la === 442 ? 442 : 440;

let conGuias = ajustes.conGuias !== false;
let largo = ajustes.largo >= 180 && ajustes.largo <= 360 ? ajustes.largo : 325; // mm de la cejilla al puente
let espera = [0, 5, 10, 15].includes(ajustes.espera) ? ajustes.espera : 5;       // segundos para ubicarse antes de tocar
let parte = 'guias';                  // de la sección Dedos: guias, comprobar, mapa o mano
let mapa = manoEn(''), elegida = nota(2, 1); // notas del mapa y la que se está mirando
let guia = 0, tomas = [], lecturas = [], soltada = true, corridas = {}; // comprobación de las guías; 0 es la cuerda al aire

let clase = CLASES.find(c => c.id === ajustes.clase) || CLASES.find(c => !progreso.clases[c.id]) || CLASES[0];
let fase = 'portada';                 // portada, paso o final
let paso = Number.isInteger(ajustes.paso) && clase.pasos[ajustes.paso] ? ajustes.paso : 0;
let logrado = false, afinadas = new Set(), arcadas = 0, limpia = 0;
let restante = 0, corriendo = false, ultimoTic = 0, inicioPaso = 0;

let serie = leccion.notas;            // notas que se están tocando, en una lección o en una clase
let pieza = null;                     // ejercicio del libro, si la serie viene de uno
let musica = null;                    // reproducción o pasada a tempo en curso
let informe = null;                   // colores de la última pasada a tempo
let tempo = Number.isInteger(ajustes.tempo) && ajustes.tempo >= 40 && ajustes.tempo <= 132 ? ajustes.tempo : 50; // negras por minuto
let actual = 0, marcas = [];          // avance en la serie
let limite = serie.length;            // dónde termina lo que se practica: un tramo o la serie completa
let fijada = null, detectada = 2;     // cuerda en el afinador (fijada = null: la detecta sola)
let ultimas = [], sostenida = 0, anotada = false;
let ignorarHasta = 0, silencioHasta = 0, ultimaLectura = 0, ultimoSonido = 0;

const pasoActual = () => clase.pasos[paso];
/** Qué se hace con el micrófono: afinar, serie, arcadas, comprobar (guías), mapa, o nada. */
function modo() {
  if (vista === 'clase') return fase === 'paso' && !['leer', 'duo'].includes(pasoActual().tipo) ? pasoActual().tipo : null;
  if (vista === 'dedos') return ['comprobar', 'mapa'].includes(parte) ? parte : null;
  return { afinar: 'afinar', practicar: 'serie' }[vista] ?? null;
}
function objetivo() {
  if (modo() === 'serie') return actual < limite ? serie[actual] : null;
  if (modo() === 'comprobar') return nota(2, guia);
  if (modo() === 'mapa') return elegida;
  return nota(modo() === 'arcadas' ? pasoActual().cuerda : fijada ?? detectada, 0);
}
const tolerancia = () => modo() === 'afinar' ? TOLERANCIA_AFINADOR : modo() === 'comprobar' ? 8 : vista === 'dedos' ? 20 : vista === 'clase' ? 30 : exigencia;
function persistir() {
  guardar({ ajustes: { vista, leccion: leccion.id, exigencia, la, tempo, espera, largo, conGuias, clase: clase.id, paso }, progreso });
  subir(progreso);
}

// ---------- Lo que se ve ----------

function decir(texto) {
  if ($('mensaje').textContent !== texto) $('mensaje').textContent = texto;
}

/** En una clase, solo las posiciones que se usan; en Practicar, toda la mano. */
function dedosVisibles() {
  if (modo() === 'mapa') return mapa;
  if (modo() === 'comprobar') return [1, 2, 3, 4].map(d => nota(2, d));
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
    guias: conGuias || modo() === 'comprobar',
    alTocarCuerda: i => { if (modo() === 'afinar') fijarCuerda(i); if (modo() === 'mapa') mirarNota(nota(i, 0)); oir(CUERDAS[i].midi); },
    alTocarDedo: modo() === 'mapa' ? n => { mirarNota(n); oir(n.midi); } : null,
  });
}

const nombreJuntas = o => juntas(o).map(nombreDe).join(' + ');
/** «la, dedo 2, en la guía 2»; en una doble cuerda, más corto: «la con el 2». */
function dondeVa(n, junta) {
  const cuerda = min(CUERDAS[n.cuerda].nombre);
  if (!n.dedo) return cuerda + (junta ? ' al aire' : ', al aire');
  if (junta) return `${cuerda} con el ${n.dedo}`;
  const lugar = conGuias && dondeCae(semitonosDe(n));
  return `${cuerda}, dedo ${n.dedo}${lugar ? `, ${lugar}` : ''}`;
}

const pentagrama = () => dibujarPentagrama($(vista === 'clase' ? 'pentagrama-clase' : 'pentagrama'), serie, actual, informe || marcas, pieza);

function enEspera() {
  const o = objetivo();
  $('nota').textContent = o ? nombreJuntas(o) : '¡Listo!';
  $('nota').classList.toggle('doble', Boolean(o?.notas));
  $('aguja').style.cssText = 'left:50%;opacity:.25';
  moverPunto($('diapason'), null);
  if (!o) decir(vista === 'clase' ? 'Muy bien. Pasa al siguiente paso.' : 'Terminaste la lección. Repítela o pasa a la siguiente.');
  else if (modo() === 'comprobar') decirGuia();
  else if (modo() === 'mapa') decir(audio.escuchando() ? 'Tócala con el arco.' : 'Activa el micrófono para comprobar tu dedo.');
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
  const piezas = Object.entries(progreso.ritmo).sort((a, b) => b[1].dia.localeCompare(a[1].dia)).slice(0, 12);
  $('con-ritmo').hidden = !piezas.length;
  $('por-pieza').replaceChildren(...piezas.map(([id, v]) => barra(nombreDePasada(id), v.ultima, 1, `${Math.round(v.ultima * 100)}% a ${v.tempo}`)));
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

/** «104» es el ejercicio completo; «104:15-31», un tramo; «c-…», una canción. */
function nombreDePasada(clave) {
  const [id, compases] = clave.split(':');
  const titulo = (ejercicio(id) || ejercicio(Number(id)))?.titulo ?? id;
  return compases ? `${titulo}, ${compases}` : titulo;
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
  pararMusica();
  apagarMetronomo();
  cerrarInforme();
  leccion = l;
  serie = l.notas;
  limite = serie.length;
  pieza = l.pieza || null;
  actual = 0;
  marcas = [];
  $('titulo-leccion').textContent = l.titulo;
  $('consejo').textContent = l.consejo;
  listaLecciones();
  prepararRitmo();
  reiniciarEscucha();
  pentagrama();
  diapason();
  enEspera();
  persistir();
}

function avanzar(afinada) {
  if (informe) cerrarInforme();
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
  pararMusica();
  apagarMetronomo();
  vista = v;
  callar();
  for (const x of VISTAS) {
    $(`vista-${x}`).hidden = x !== v;
    $(`ir-${x}`).setAttribute('aria-pressed', x === v);
  }
  if (v === 'practicar') $('ritmo-practicar').append($('ritmo'));
  if (v === 'clase') $('ritmo-clase').append($('ritmo'));
  if (v === 'practicar') return prepararEscucha(), abrirLeccion(leccion);
  if (v === 'clase') verClase();
  else prepararEscucha();
  if (v === 'progreso') verProgreso();
  if (v === 'dedos') abrirParte(parte);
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

// ---------- Dedos y guías ----------

const PARTES = ['guias', 'comprobar', 'mapa', 'mano'];

function abrirParte(p) {
  parte = p;
  for (const x of PARTES) {
    $(`dedos-${x}`).hidden = x !== p;
    $(`parte-${x}`).setAttribute('aria-pressed', x === p);
  }
  if (p === 'comprobar') return elegirGuia(0);
  prepararEscucha();
  if (p === 'mapa') mirarNota(elegida);
}

function mirarNota(n) {
  elegida = n;
  const lugar = dondeCae(semitonosDe(n));
  $('donde-cae').textContent = `${nombreDe(n)}: cuerda ${min(CUERDAS[n.cuerda].nombre)}, ${n.dedo ? `dedo ${n.dedo}, ${lugar}` : 'al aire'}.`;
  reiniciarEscucha();
  diapason();
  enEspera();
}

function verLargo() {
  $('largo').value = largo;
  $('lamina-guias').innerHTML = laminaGuias(largo);
  $('lamina-guias').setAttribute('aria-label', 'Distancia de cada guía a la cejilla, en milímetros');
}

function elegirGuia(i) {
  guia = i;
  tomas = [];
  lecturas = [];
  soltada = true;
  listaGuias();
  prepararEscucha();
}

function listaGuias() {
  $('lista-guias').replaceChildren(...['Al aire', 'Guía 1', 'Guía 2', 'Guía 3', 'Guía 4'].map((t, i) => {
    const b = document.createElement('button');
    b.textContent = t + (corridas[i] === 0 ? ' ✓' : '');
    b.setAttribute('aria-pressed', i === guia);
    b.onclick = () => elegirGuia(i);
    return b;
  }));
}

function decirGuia() {
  if (!audio.escuchando()) return decir('Activa el micrófono para comprobar las guías.');
  if (!guia) return decir('Primero toca la cuerda la al aire, para saber si está afinada.');
  if (tomas.length === 3) return decir(resultadoGuia());
  decir(tomas.length ? `Van ${tomas.length} de 3. Levanta el dedo y vuelve a pisar.` : `Pisa la guía ${guia} con el dedo ${guia} y toca la cuerda la. Debe sonar ${min(nombreDe(objetivo()))}.`);
}

/** Con tres intentos: hacia dónde correr la cinta y cuánto. */
function resultadoGuia() {
  if (Math.max(...tomas) - Math.min(...tomas) > 25) return 'Los tres intentos cayeron en lugares distintos. Pisa en el centro de la cinta y pulsa la guía para repetir.';
  const mm = corrida(largo, SEMITONOS[guia], mediana(tomas)), cuanto = Math.round(Math.abs(mm) * 2) / 2;
  if (corridas[guia] === 0) return `La guía ${guia} está en su lugar.${guia < 4 ? ` Sigue con la ${guia + 1}.` : ' Terminaste.'}`;
  return `Corre la guía ${guia} unos ${String(cuanto).replace('.', ',')} mm hacia ${mm > 0 ? 'la voluta' : 'el puente'}. Después púlsala para medir otra vez.`;
}

function medirGuia(dt, desvio, estable) {
  if (tomas.length === 3) return decir(resultadoGuia());
  if (!soltada) return decirGuia();
  if (Math.abs(desvio) > 150) { sostenida = 0; lecturas = []; return decir('Suena otra nota. Revisa que pises la guía en la cuerda la.'); }
  if (!estable) return;
  sostenida += dt;
  lecturas.push(desvio);
  if (sostenida < 900) return decir('Sostén la nota.');
  const cayo = mediana(lecturas);
  sostenida = 0;
  lecturas = [];
  soltada = false;
  if (!guia) {
    if (Math.abs(cayo) > 8) return decir(`La cuerda la está ${cayo > 0 ? 'alta' : 'baja'}. Afínala primero en la sección Afinar.`);
    corridas[0] = 0;
    elegirGuia(1);
    soltada = false; // la cuerda al aire todavía suena
    return;
  }
  tomas.push(cayo);
  // Menos de un milímetro no se nota al pisar.
  if (tomas.length === 3) {
    corridas[guia] = Math.max(...tomas) - Math.min(...tomas) <= 25 && Math.abs(corrida(largo, SEMITONOS[guia], mediana(tomas))) < 1 ? 0 : 1;
    listaGuias();
  }
  decirGuia();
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
  apagarMetronomo();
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
  apagarMetronomo();
  cerrarInforme();
  if (p.tipo === 'serie' || p.tipo === 'duo') {
    pieza = ejercicio(p.ejercicio ?? p.ejercicios?.[0]) || null;
    serie = pieza?.notas || LECCIONES.find(l => l.id === p.leccion).notas;
    marcas = [];
    actual = p.tramo?.[0] > 1 ? serie.findIndex(n => pieza.numeros[n.compas] >= p.tramo[0]) : 0;
    limite = p.tramo ? serie.findLastIndex(n => pieza.numeros[n.compas] <= p.tramo[1]) + 1 : serie.length;
  }
  $('libro').hidden = !p.libro;
  $('libro-texto').textContent = p.libro || '';
  prepararRitmo();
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
      prepararRitmo();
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
  anotarAvance(clase, i);
  persistir();
}

/** Guarda dónde va, para seguir desde otro dispositivo. */
function anotarAvance(c, i) {
  if (progreso.avance?.clase !== c.id || progreso.avance.paso !== i) progreso.avance = { clase: c.id, paso: i, cuando: Date.now() };
}

function irAPaso(i) {
  if (i >= clase.pasos.length) {
    progreso.clases[clase.id] = fechaLocal();
    anotarAvance(CLASES[CLASES.indexOf(clase) + 1] || clase, 0);
    paso = 0;
    fase = 'final';
    if (audio.escuchando()) apagarMicrofono();
    verClase();
    persistir();
  } else abrirPaso(i);
  $('vista-clase').scrollIntoView({ block: 'start' });
}

// ---------- Tocar, metrónomo y ritmo ----------

const enPaso = () => vista === 'clase' && fase === 'paso';
const tramoActual = () => enPaso() ? pasoActual().tramo : undefined;

/** Muestra los botones que sirven para la pieza o la lección abierta. */
function prepararRitmo() {
  const tipo = vista === 'clase' ? pasoActual().tipo : 'serie';
  $('ritmo').hidden = !['serie', 'duo'].includes(tipo);
  $('solo-maestro').hidden = tipo !== 'duo';
  $('oir-ejercicio').hidden = !pieza;
  $('oir-ejercicio').textContent = pieza?.maestro.length ? 'Oír las dos voces' : 'Oírlo';
  // Con el acompañamiento sonando no se distingue el violín: en el dúo no se mide.
  $('a-tempo').hidden = $('pista-ritmo').hidden = !pieza || tipo === 'duo';
  $('metronomo').hidden = tipo === 'duo';
  $('campo-espera').hidden = !pieza;
  verTempo();
}

function verTempo() {
  $('tempo').textContent = tempo;
  $('mas-lento').disabled = tempo <= 40;
  $('mas-rapido').disabled = tempo >= 132;
}

function cambiarTempo(cuanto) {
  const seguia = metronomo;
  pararMusica();
  tempo = Math.max(40, Math.min(132, tempo + cuanto));
  verTempo();
  if (seguia) alternarMetronomo(true);
  persistir();
}

let metronomo = false;
const tiempos = () => pieza ? Math.round(pieza.porCompas / pieza.pulso) : 4;

function verPulsos(cual) {
  const n = tiempos();
  if ($('pulsos').childElementCount !== n) $('pulsos').replaceChildren(...Array.from({ length: n }, () => document.createElement('i')));
  [...$('pulsos').children].forEach((x, i) => { x.className = i === cual ? 'este' : ''; });
}

function alternarMetronomo(encender = !metronomo) {
  if (encender) {
    pararMusica();
    audio.encenderMetronomo((60 / tempo) * (pieza?.pulso ?? 1), tiempos());
  } else audio.apagarMetronomo();
  metronomo = encender;
  $('metronomo').setAttribute('aria-pressed', metronomo);
  if (metronomo) { $('parar-musica').hidden = $('ya').hidden = true; $('pulsos').hidden = false; }
  $('sonando').hidden = !metronomo;
}
const apagarMetronomo = () => { if (metronomo) alternarMetronomo(false); };
setInterval(() => { if (metronomo) verPulsos(audio.tiempoDelMetronomo()); }, 40);

/** Golpes desde el comienzo de la cuenta. La anacrusa ocupa el final del último compás contado. */
function golpesHasta(fin) {
  const { pulso, porCompas } = pieza, golpes = [];
  for (let t = 0; t < fin - 1e-6; t += pulso) golpes.push({ golpe: true, inicio: t, fuerte: Math.abs(t / porCompas - Math.round(t / porCompas)) < 1e-6 });
  return golpes;
}

/** Pone los tramos uno tras otro después de la cuenta. @returns { total, tramos: [{ desde, mueve, suya }] } */
function enFila(partes, cuenta) {
  let total = cuenta;
  const tramos = partes.map(p => {
    const mueve = total - p.inicio, desde = total;
    total += p.largo;
    return { desde, mueve, suya: n => n.inicio > p.inicio - 1e-6 && n.inicio < p.inicio + p.largo - 1e-6 };
  });
  return { total, tramos };
}
const seToca = n => !n.silencio && !n.sigue;

/** Da unos segundos para acomodar el violín y muestra dónde va la primera nota. Luego sigue. */
function ubicarse(seguir) {
  if (!espera) return seguir();
  const inicio = serie.findIndex(n => pieza.numeros[n.compas] >= (tramoActual()?.[0] || 0)), o = serie[inicio], hasta = performance.now() + espera * 1000;
  cerrarInforme();
  musica = { actual, marcas };
  actual = inicio;
  marcas = [];
  pentagrama();
  if (!modo()) $('tablero').hidden = false; // en el dúo el diapasón no se ve
  dibujarDiapason($('diapason'), { objetivo: o, dedos: juntas(o), guias: conGuias, alTocarCuerda: () => {} });
  $('sonando').hidden = $('ya').hidden = false;
  $('pulsos').hidden = true;
  const listo = () => { pararMusica(); seguir(); };
  $('ya').onclick = listo;
  const contar = () => {
    const faltan = Math.ceil((hasta - performance.now()) / 1000);
    if (faltan <= 0) return listo();
    const donde = o.notas ? `en ${o.notas.map(n => dondeVa(n, true)).join(' y ')}` : `en la cuerda ${dondeVa(o)}`;
    $('conteo').textContent = `Ubícate, faltan ${faltan}. Empiezas ${donde}.`;
  };
  musica.reloj = setInterval(contar, 100);
  contar();
  $('sonando').scrollIntoView({ block: 'nearest' });
}

/** Toca el ejercicio del paso. Con el alumno callado, cuenta un compás y hace las repeticiones. */
function tocarPieza(soloMaestro) {
  pararMusica();
  apagarMetronomo();
  // Compás de entrada: en 2/4 se cuentan dos.
  const cuenta = soloMaestro ? (pieza.porCompas < 3 && pieza.pulso === 1 ? 2 : 1) * pieza.porCompas - pieza.anacrusa : 0;
  const { total, tramos } = enFila(soloMaestro ? recorrido(pieza) : deCorrido(pieza, tramoActual()), cuenta);
  const notas = golpesHasta(cuenta);
  for (const { mueve, suya } of tramos) {
    for (const n of pieza.maestro.filter(suya).filter(seToca)) for (const m of n.midis) {
      notas.push({ hz: frecuencia(m, la), inicio: n.inicio + mueve, dura: n.suena, fuerza: soloMaestro ? 0.11 : 0.05 });
    }
    if (!soloMaestro) for (const n of pieza.alumno.filter(suya).filter(seToca)) for (const m of juntas(n)) {
      notas.push({ hz: frecuencia(m.midi, la), inicio: n.inicio + mueve, dura: n.suena, fuerza: n.notas ? 0.1 : 0.15 });
    }
  }
  seguirPieza(notas, cuenta, total, tramos);
}

/** Hace sonar las notas y mueve el pentagrama con ellas. */
function seguirPieza(notas, cuenta, total, tramos, alTerminar = pararMusica) {
  const negra = 60 / tempo, inicio = audio.tocarNotas(notas, negra);
  cerrarInforme();
  musica = { actual, marcas, inicio, negra };
  marcas = [];
  $('sonando').hidden = $('parar-musica').hidden = $('pulsos').hidden = false;
  musica.reloj = setInterval(() => {
    const t = (audio.ahora() - inicio) / negra;
    if (t >= total) return alTerminar();
    const tiempo = Math.max(0, t) - (tramos.findLast(x => x.desde <= t) || tramos[0]).mueve;
    const i = Math.max(0, serie.findLastIndex(n => n.inicio <= (t < cuenta ? -tramos[0].mueve + cuenta : tiempo) + 1e-6));
    $('conteo').textContent = cuenta && t < cuenta
      ? `Entras en ${Math.ceil((cuenta - Math.max(0, t)) / pieza.pulso)}`
      : `Compás ${pieza.numeros[pieza.alumno.findLast(n => n.inicio <= tiempo + 1e-6).compas] || 1} de ${pieza.numeros.at(-1)}`;
    verPulsos(Math.floor(((t < 0 ? 0 : t) % pieza.porCompas) / pieza.pulso + 1e-6));
    if (i !== actual) { actual = i; pentagrama(); }
  }, 40);
  return inicio;
}

/** La persona toca de corrido con el metrónomo y al final se compara con lo escrito. */
async function tocarATempo() {
  callar();
  pararMusica();
  apagarMetronomo();
  if (!audio.escuchando()) {
    const deEsta = pieza;
    await alternarMicrofono();
    if (!audio.escuchando()) return $('aviso').scrollIntoView({ block: 'center' });
    if (pieza !== deEsta || modo() !== 'serie') return; // cambió de paso mientras daba el permiso
  }
  ubicarse(empezarPasada);
}

function empezarPasada() {
  const negra = 60 / tempo, { porCompas, pulso } = pieza, desdeCero = !(tramoActual()?.[0] > 1);
  let cuenta = porCompas - (desdeCero ? pieza.anacrusa : 0);
  while (cuenta / pulso < 3 - 1e-6) cuenta += porCompas; // tres golpes, para medir el retraso
  const { total, tramos } = enFila(deCorrido(pieza, tramoActual()), cuenta);
  const escritas = [], silencios = [];
  for (const { mueve, suya } of tramos) for (const n of pieza.alumno.filter(suya)) {
    const e = { t: (n.inicio + mueve) * negra, dura: (n.suena ?? n.dura) * negra, compas: pieza.numeros[n.compas] || 1 };
    if (n.silencio) { if (e.dura > 0.6) silencios.push(e); }
    else if (seToca(n)) escritas.push({ ...e, notas: juntas(n), turno: n.turno, larga: n.suena >= 2 * pulso && !n.marca?.includes('!') });
  }
  const golpes = golpesHasta(total), acordes = escritas.map((e, i) => ({ ...e, i, hzs: e.notas.map(n => frecuencia(n.midi, la)) })).filter(e => e.hzs.length > 1);
  const inicio = seguirPieza(golpes, cuenta, total + 0.6 / negra, tramos, () => terminarPasada(true));
  Object.assign(musica, { escritas, silencios, golpes: golpes.filter(g => g.inicio < cuenta - 1e-6) });
  audio.grabar({ desde: inicio, dura: cuenta * negra + 0.2 }, t => acordes.filter(e => t - inicio > e.t - 0.5 && t - inicio < e.t + e.dura + 0.6));
}

/** @param completa false si la persona paró antes: se evalúa hasta donde llegó */
function terminarPasada(completa) {
  const { escritas, silencios, golpes, inicio, negra } = musica, llego = completa ? Infinity : audio.ahora() - inicio - 0.5;
  const grabado = audio.dejarDeGrabar();
  pararMusica();
  const tocadas = escritas.filter(e => e.t + e.dura < llego);
  if (!grabado || tocadas.length < 4) return;
  const cuadros = grabado.cuadros.map(c => ({ ...c, t: c.t - inicio })).filter(c => c.t > escritas[0].t - 0.6);
  const retraso = medirRetraso(grabado.crudo, grabado.tasa, golpes.map(g => ({ t: g.inicio * negra, hz: audio.hzDeGolpe(g.fuerte) })));
  const r = evaluar({ escritas: tocadas, silencios: silencios.filter(s => s.t + s.dura < llego), cuadros, retraso, la });
  const { parte, valido, titulo, lineas } = explicar(r, tocadas, tempo, vista === 'clase' ? 30 : exigencia);
  informe = [];
  // Las semicorcheas repetidas se dibujan juntas: gana el peor resultado del grupo.
  if (valido) r.notas.forEach((n, i) => {
    const k = tocadas[i].turno, m = n.estado === 'bien' ? true : n.estado === 'sin' ? undefined : n.estado;
    if (informe[k] === undefined || informe[k] === true) informe[k] = m ?? informe[k];
  });
  $('resultado-titulo').textContent = completa || !valido ? titulo : `${titulo}, hasta donde llegaste`;
  lista('resultado-lineas', lineas);
  $('resultado-clave').hidden = !valido;
  $('resultado').hidden = false;
  if (valido && completa) {
    const tramo = tramoActual();
    registrarRitmo(progreso, pieza.id + (tramo ? `:${tramo.join('-')}` : ''), parte, tempo);
    if (parte >= 0.8 && enPaso()) lograr();
    persistir();
  }
  pentagrama();
  $('resultado').scrollIntoView({ block: 'nearest' });
}

function cerrarInforme() {
  informe = null;
  $('resultado').hidden = true;
}

function pararMusica() {
  $('conteo').textContent = '';
  $('ya').hidden = true;
  if (!metronomo) $('sonando').hidden = true;
  if (!musica) return;
  clearInterval(musica.reloj);
  ({ actual, marcas } = musica); // vuelve a donde iba la práctica
  musica = null;
  audio.dejarDeGrabar();
  audio.callarNotas();
  prepararEscucha();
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
    if (ahora - ultimoSonido > 200) { limpia = 0; soltada = true; lecturas = []; } // se cortó el sonido: otra arcada u otro intento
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
  const estable = ultimas.length === 5 && 1200 * Math.log2(Math.max(...ultimas) / Math.min(...ultimas)) < 25;
  if (modo() === 'comprobar') return medirGuia(dt, desvio, estable);
  if (modo() === 'afinar' && vista === 'clase') {
    sostenida = afinada ? sostenida + dt : 0;
    if (sostenida > 800 && !afinadas.has(o.cuerda)) {
      afinadas.add(o.cuerda);
      if (fijada !== null) { fijada = null; diapason(); } // sigue con la próxima
      if (afinadas.size === 4) lograr();
      verLogros();
    }
  }
  if (modo() === 'serie') {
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
  if (modo() === 'afinar') return consejoAfinador(desvio, fijada !== null);
  if (Math.abs(desvio) > 150) {
    const suena = nombreNota(Math.round(69 + 12 * Math.log2(hz / la)));
    return `Suena ${min(suena)} y buscamos ${min(nombreDe(o))}. Revisa cuerda y dedo.`;
  }
  const cuanto = Math.abs(desvio) > 45 ? '' : 'un poquito ';
  if (o.dedo) return `Está ${cuanto}${alta ? 'alta: corre el dedo hacia la voluta.' : 'baja: corre el dedo hacia el puente.'}`;
  return `La cuerda está ${cuanto}${alta ? 'alta' : 'baja'}: afínala antes de seguir.`;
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
$('solo-maestro').onclick = () => { callar(); pararMusica(); apagarMetronomo(); audio.despertar(); ubicarse(() => tocarPieza(true)); };
$('parar-musica').onclick = () => musica?.escritas ? terminarPasada(false) : pararMusica();
$('a-tempo').onclick = tocarATempo;
$('metronomo').onclick = () => alternarMetronomo();
$('mas-lento').onclick = () => cambiarTempo(-4);
$('mas-rapido').onclick = () => cambiarTempo(4);
setInterval(() => {
  cuidarPantalla(enPaso() || Boolean(musica) || metronomo || audio.escuchando());
  $('pantalla').hidden = !pantallaNegada();
}, 1000);
$('pausa').onclick = () => { corriendo = !corriendo; reloj(); };
$('leer').hidden = !voz;
$('leer').onclick = leerPaso;
$('oir').onclick = () => { pararMusica(); const o = objetivo(); if (o) oir(...juntas(o).map(n => n.midi)); };
$('repetir').onclick = () => abrirLeccion(leccion);
$('saltar').onclick = () => { if (objetivo()) avanzar(false); };
for (const p of PARTES) $(`parte-${p}`).onclick = () => { pararMusica(); abrirParte(p); };
$('a-comprobar').onclick = () => { abrirParte('comprobar'); $('vista-dedos').scrollIntoView({ block: 'start' }); };
$('largo').oninput = e => {
  const mm = Number(e.target.value);
  if (mm < 180 || mm > 360) return;
  largo = mm;
  corridas = {};
  $('lamina-guias').innerHTML = laminaGuias(largo);
  persistir();
};
$('largo').onblur = verLargo;
$('con-guias').checked = conGuias;
$('con-guias').onchange = e => { conGuias = e.target.checked; persistir(); if (modo()) { diapason(); enEspera(); } };
$('tonalidad').replaceChildren(...TONALIDADES.map(([nombre, armadura]) => new Option(nombre, armadura)));
$('tonalidad').onchange = e => {
  mapa = manoEn(e.target.value);
  mirarNota(mapa.find(n => n.cuerda === elegida.cuerda && n.dedo === elegida.dedo) || elegida);
};
$('lamina-mano').innerHTML = LAMINAS.caida.svg;
$('lamina-mano').setAttribute('aria-label', LAMINAS.caida.alt);
verLargo();
$('espera').value = espera;
$('espera').onchange = e => { espera = Number(e.target.value); persistir(); };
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
  const nube = normalizar(guardado), aqui = progreso.avance, nuevo = avanceMasNuevo(aqui, nube.avance);
  if (nube.total > progreso.total || Object.keys(nube.ritmo).length > Object.keys(progreso.ritmo).length || Object.keys(nube.clases).length > Object.keys(progreso.clases).length) {
    progreso = nube;
    listaLecciones();
    if (vista === 'progreso') verProgreso();
    if (vista === 'clase' && fase === 'portada') verClase();
  }
  progreso.avance = nuevo;
  if (nuevo && nuevo !== aqui && fase === 'portada') {
    clase = CLASES.find(c => c.id === nuevo.clase) || clase;
    paso = Math.min(nuevo.paso, clase.pasos.length - 1);
    if (vista === 'clase') verClase();
  }
  if (nuevo || progreso.total || Object.keys(progreso.clases).length || Object.keys(progreso.ritmo).length) persistir();
});
