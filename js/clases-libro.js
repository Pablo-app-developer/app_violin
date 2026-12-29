// Clases 2 a 18: siguen, en su orden, los ejercicios 1 a 50 de Wohlfahrt, Op. 38.
// Las clases 19 a 51 están en clases-libro-2.js; claseDelLibro arma las dos partes.
// `libro` cita la edición de 1882; todo lo demás es texto de la app.
// Cada clase: idea nueva (lo que se explica primero), ejercicios, una canción y tarea.
import { PARTITURAS } from './canciones.js';
import { DEL_LIBRO_2 } from './clases-libro-2.js';
import { ejercicio } from './metodo.js';

const DEL_LIBRO_1 = [
  {
    titulo: 'el primer dedo', meta: 'Leer el compás de 2/4 y poner el primer dedo en las cuatro cuerdas.',
    ideas: [
      {
        titulo: 'Lee el compás de 2/4', minutos: 3, libro: 'Cada número, cada parte de él, comienza con la arqueada hacia abajo.',
        texto: ['Cada compás tiene dos tiempos. Cada negra dura uno: cuenta «un, dos».', 'Cada negra lleva su propia pasada de arco: abajo, arriba, abajo, arriba.', 'La doble barra con dos puntos significa «repite».'],
      },
      {
        titulo: 'Pon el primer dedo', minutos: 4, lamina: 'dedo1', antesDe: 3,
        texto: ['Si tu violín no tiene guías, ponlas antes: en la sección Dedos te digo dónde va cada una y las compruebas con el micrófono.', 'Violín en el hombro, muñeca izquierda recta y uñas cortas. El índice cae doblado en escuadra, sobre la punta; el pulgar queda enfrente, sin apretar.', 'En sol, re y la va separado de la cejilla. En mi va casi pegado, porque de mi a fa hay solo medio tono.', 'Pruébalo en pizzicato, sin bajar el violín: pellizca la cuerda con el índice derecho. Si suena apagada, apoya el dedo con más firmeza.'],
      },
    ],
    ejercicios: [
      { n: 1, titulo: 'la y mi al aire', libro: 'Úsese una arqueada larga y vigorosa.', texto: ['Primero óyelo. Después tócalo despacio, nota por nota.'] },
      { n: 2, titulo: 'sol y re al aire', texto: ['Sube el codo derecho para llegar a sol. Las cuerdas graves piden un arco más lento.'] },
      { n: 3, titulo: 'fa y si', libro: 'Este signo colocado sobre dos notas indica que entre ellas hay un semitono de distancia.', texto: ['El corchete une mi y fa: ahí el dedo cae pegado a la cejilla. En si, sepáralo.'] },
      { n: 4, titulo: 'mi y la', texto: ['En el compás seis pasas de la, con el dedo, a re al aire: levanta el dedo y cambia de cuerda a la vez.'] },
    ],
    listo: 'toques los n.º 3 y 4 con el maestro sin parar',
  },
  {
    titulo: 'el segundo dedo', meta: 'Sumar el segundo dedo sin perder el primero.',
    ideas: [{
      titulo: 'Pon el segundo dedo', minutos: 4, lamina: 'dedo2', libro: 'Sosténgase el primer dedo sobre la cuerda cuando se coloque el segundo.',
      texto: ['En la y en re, el segundo va pegado al primero: hay medio tono.', 'En mi y en sol, va separado: hay un tono.', 'Pruébalo primero en pizzicato, con el violín en el hombro: primer dedo, segundo dedo, primer dedo.'],
    }],
    ejercicios: [
      { n: 5, titulo: 'en la cuerda mi', texto: ['Fa pegado a la cejilla y sol separado. No levantes el primero al poner el segundo.'] },
      { n: 6, titulo: 'en la cuerda la', texto: ['Do va pegado a si. En el compás seis saltas de do a mi al aire.'] },
      { n: 7, titulo: 'en la cuerda re', texto: ['Fa va pegado a mi. Deja quieta la mano: solo se mueven los dedos.'] },
      { n: 8, titulo: 'en la cuerda sol', texto: ['Aquí si va separado de la. Mete el codo izquierdo un poco bajo el violín para alcanzar.'] },
    ],
    cancion: { id: 'c-panecillos', texto: ['Solo tres notas en la cuerda sol: segundo dedo, primero y al aire.', 'Las notas huecas duran dos tiempos: un arco más largo. Es tu primera canción, así que tócala de memoria cuando te salga.'] },
    listo: 'no tengas que mirar los dedos en los n.º 6 y 7',
  },
  {
    titulo: 'saltar al segundo dedo', meta: 'Pasar de la cuerda al aire al segundo dedo y caer afinado.',
    ideas: [{
      titulo: 'Caer sin buscar', minutos: 3, lamina: 'dedo2',
      texto: ['Hasta ahora el primer dedo te guiaba. Ahora saltas directo al segundo.', 'Imagina el sonido antes de tocar y deja el primer dedo cerca de la cuerda.', 'Si caes mal, no resbales el dedo: levántalo y vuelve a caer.'],
    }],
    ejercicios: [
      { n: 9, titulo: 'mi y sol', texto: ['El primer compás salta de mi a sol. El tercero sube paso a paso: compáralos.'] },
      { n: 10, titulo: 'la y do', texto: ['Do va pegado a donde iría el primer dedo. Suele quedar alto: búscalo más atrás de lo que crees.'] },
      { n: 11, titulo: 're y fa', texto: ['La misma forma de la mano que en el n.º 10, una cuerda más abajo.'] },
      { n: 12, titulo: 'sol y si', texto: ['Aquí el segundo dedo va más lejos. Prepara el codo antes de empezar.'] },
    ],
    cancion: { id: 'c-corderito', texto: ['Las mismas tres notas y, en el compás cuatro, re al aire.', 'Las notas huecas duran dos tiempos. La última, sin palito, dura cuatro.'] },
    listo: 'el segundo dedo caiga afinado al primer intento la mayoría de las veces',
  },
  {
    titulo: 'el tercer dedo', meta: 'Poner tres dedos y sostener notas de dos tiempos.',
    ideas: [
      {
        titulo: 'Cuánto dura cada nota', minutos: 3, lamina: 'figuras',
        texto: ['El signo C al comienzo del pentagrama del libro es el compás de 4/4: cuatro tiempos.', 'La blanca dura dos tiempos: usa el doble de arco, no el doble de fuerza.', 'Antes de tocar, da palmas y cuenta en voz alta el primer compás de cada ejercicio.'],
      },
      {
        titulo: 'Pon el tercer dedo', minutos: 4, lamina: 'dedo3', libro: 'Sosténgase el primero y segundo dedo en su posición mientras se ejecuta con el tercero.',
        texto: ['En sol, el tercero va pegado al segundo. En las otras cuerdas va separado.', 'Pruébalo en pizzicato y compáralo: el tercer dedo en la suena como re, una octava más alto que la cuerda re.'],
      },
    ],
    ejercicios: [
      { n: 13, titulo: 'en la cuerda mi', texto: ['Cada nota se repite. Escucha si la segunda suena igual a la primera.'] },
      { n: 14, titulo: 'en la cuerda la', texto: ['Cuatro notas seguidas suben hasta re, y luego llega mi al aire.'] },
      { n: 15, titulo: 'en la cuerda re', texto: ['Al llegar a la al aire, compara: el tercer dedo, sol, debe quedar un tono abajo.'] },
      { n: 16, titulo: 'en la cuerda sol', texto: ['Si y do van pegados. Es la cuerda que más codo pide.'] },
    ],
    cancion: { id: 'c-claro', texto: ['Empieza en do: tercer dedo en la cuerda sol. Re va al aire y mi con el primer dedo.', 'La tercera frase baja hasta sol al aire. La última repite la primera.'] },
    listo: 'subas y bajes tres dedos en las cuatro cuerdas sin parar',
  },
  {
    titulo: 'saltar al tercer dedo', meta: 'Usar las cuerdas al aire para comprobar el tercer dedo.',
    ideas: [{
      titulo: 'Afina con octavas', minutos: 3, lamina: 'dedo3',
      texto: ['El tercer dedo da la misma nota que la cuerda vecina más grave, una octava arriba.', 'En mi da la. En la da re. En re da sol.', 'Toca las dos, una tras otra. Si el dedo está bien, el violín vibra más y el sonido se abre.'],
    }],
    ejercicios: [
      { n: 17, titulo: 'mi y la', texto: ['El segundo compás baja del la agudo al la al aire: es la octava. Úsala para corregirte.'] },
      { n: 18, titulo: 'la y re', texto: ['Lo mismo entre re agudo y re al aire.'] },
      { n: 19, titulo: 're y sol', texto: ['El último compás baja del sol agudo al sol al aire.'] },
      { n: 20, titulo: 'sol y do', texto: ['Do no tiene cuerda al aire para comparar: guíate por el si, que va pegado.'] },
    ],
    cancion: { id: 'c-hans', texto: ['Empieza con el tercer dedo en re. Las dos frases del comienzo casi se repiten: busca en qué cambian.'] },
    listo: 'oigas por ti mismo cuándo la octava está desafinada',
  },
  {
    titulo: 'el cuarto dedo', meta: 'Despertar el meñique y compararlo con la cuerda al aire.',
    ideas: [{
      titulo: 'Pon el cuarto dedo', minutos: 5, lamina: 'dedo4', libro: 'Sosténganse los dedos primero, segundo y tercero en su posición mientras ejecuta el cuarto dedo.',
      texto: ['El meñique va curvo, nunca estirado del todo. Si no llega, acerca el codo, no fuerces la mano.', 'Da la misma nota que la cuerda siguiente al aire: el cuarto en la suena igual que mi.', 'Un número 4 bajo la nota indica que va con el meñique, aunque exista la cuerda al aire.', 'Se cansa rápido. Si la mano duele o se entumece, descansa.'],
    }],
    ejercicios: [
      { n: 21, titulo: 'en la cuerda mi', texto: ['El si agudo es nuevo. No hay cuerda al aire para compararlo: escucha al maestro.'] },
      { n: 22, titulo: 'en la cuerda la', texto: ['En el segundo compás tocas mi dos veces: con el meñique y al aire. Deben sonar iguales.'] },
      { n: 23, titulo: 'en la cuerda re', texto: ['Compara el la con cuarto dedo y el la al aire.'] },
      { n: 24, titulo: 'en la cuerda sol', texto: ['Es el más exigente para el meñique. Hazlo una vez y descansa la mano.'] },
    ],
    cancion: { id: 'c-estrellita', texto: ['El la del segundo compás va con el meñique, para no cambiar de cuerda.'] },
    listo: 'mi con el meñique y mi al aire suenen iguales',
  },
  {
    titulo: 'subir y bajar', meta: 'Mantener los dedos puestos al subir para que ya estén listos al bajar.',
    ideas: [{
      titulo: 'Deja los dedos puestos', minutos: 3, lamina: 'dedo4', libro: 'Al ascender déjense los dedos en su lugar, puesto que se han de necesitar otra vez al descender.',
      texto: ['Al subir, cada dedo se suma a los anteriores.', 'Al bajar, solo levantas uno a la vez: el siguiente ya está puesto y afinado.', 'Levántalos poco. Dedos cerca de la cuerda son dedos rápidos.'],
    }],
    ejercicios: [
      { n: 25, titulo: 'en la cuerda mi', texto: ['Blancas largas y parejas. Reparte el arco: que no se acabe antes de tiempo.'] },
      { n: 26, titulo: 'en la cuerda la', texto: ['El mi del compás cinco va con el meñique.'] },
      { n: 27, titulo: 'en la cuerda re', texto: ['El compás siete baja en negras: cuarto, tercero, segundo, primero.'] },
      { n: 28, titulo: 'en la cuerda sol', texto: ['El maestro toca corcheas mientras tú sostienes. No te apures por oírlo.'] },
    ],
    cancion: { id: 'c-rhody', texto: ['Al bajar de sol a mi, cada dedo ya debe estar puesto.'] },
    listo: 'bajes los cuatro dedos sin que se mueva la mano',
  },
  {
    titulo: 'ligar dos notas', meta: 'Tocar dos notas en una sola pasada de arco.',
    ideas: [{
      titulo: 'Qué es una ligadura', minutos: 3, libro: 'Al principio, tóquese este ejercicio sin ligar las notas.',
      texto: ['La curva une notas que van en el mismo arco, sin detenerlo.', 'El arco sigue igual de lento. Lo que cambia es el dedo.', 'Reparte: medio arco para la primera nota y medio para la segunda.', 'La app oye las notas, no los cambios de arco. Eso lo cuidas tú.'],
    }],
    ejercicios: [
      { n: 29, titulo: 'ligadura y blanca', texto: ['Dos notas en un arco y luego una blanca en el siguiente: los dos arcos duran lo mismo.'] },
      { n: 30, titulo: 'todas ligadas', texto: ['Una pasada de arco por cada dos notas, durante todo el ejercicio.'] },
      { n: 31, titulo: 'dos ligadas y dos sueltas', texto: ['En las sueltas gasta menos arco, para no terminar siempre en la punta.'] },
    ],
    cancion: { id: 'c-wenceslao', texto: ['Las ligaduras son sugerencia de la app. Si te enredan, tócala primero suelta.'] },
    listo: 'no se oiga el cambio de dedo como un golpe',
  },
  {
    titulo: 'mezclar arcos', meta: 'Combinar ligaduras, notas sueltas y cambios de cuerda.',
    ideas: [{
      titulo: 'Dos partes, dos repeticiones', minutos: 2,
      texto: ['El n.º 34 tiene dos partes. Cada una va entre dobles barras y se repite antes de seguir.', 'Al tocar solo con el maestro, la app hace esas repeticiones.'],
    }],
    ejercicios: [
      { n: 32, titulo: 'dos sueltas y dos ligadas', texto: ['Al revés que el n.º 31: las ligadas llegan al final del compás.'] },
      { n: 33, titulo: 'ligar y cambiar de cuerda', texto: ['Desde el tercer compás subes a la cuerda mi. Baja el codo derecho antes de llegar.'] },
      { n: 34, titulo: 'primera pieza en dos partes', texto: ['En el compás dos saltas de sol, tercer dedo, a re al aire. Es la misma cuerda: solo levanta el dedo.'] },
    ],
    listo: 'toques el n.º 34 completo, con sus repeticiones',
  },
  {
    titulo: 'piezas más largas', meta: 'Sostener la concentración en dos piezas de dieciséis compases.',
    ideas: [{
      titulo: 'Cómo estudiar algo largo', minutos: 2,
      texto: ['No empieces siempre desde el principio. Busca los dos compases más difíciles y repítelos cinco veces.', 'Luego únelos con el compás anterior y el siguiente.', 'Solo al final toca la pieza entera.'],
    }],
    ejercicios: [
      { n: 35, titulo: 'el cuarto dedo en acción', texto: ['La segunda parte empieza con mi en la cuerda la: usa el meñique para no cambiar de cuerda.'], minutos: 8 },
      { n: 36, titulo: 'saltos entre la y mi', texto: ['Desde si subes a sol en la otra cuerda. Prepara el segundo dedo antes de mover el arco.'], minutos: 8 },
    ],
    listo: 'toques una de las dos completa sin detenerte',
  },
  {
    titulo: 'tres tiempos y corcheas', meta: 'Sentir el compás de tres y tocar dos notas por tiempo.',
    ideas: [{
      titulo: 'Tres tiempos y medios tiempos', minutos: 4, lamina: 'figuras',
      texto: ['En 3/4 cuentas «un, dos, tres», con apoyo en el uno.', 'Dos corcheas caben en un tiempo. Cuenta «un-y, dos-y».', 'Da palmas al ritmo de la polka antes de tocarla: corta, corta, larga.'],
    }],
    ejercicios: [
      { n: 37, titulo: 'Allegretto en tres', texto: ['Termina en do, su nota de reposo. Los mi repetidos del compás cuatro van con el meñique.'], minutos: 7 },
      { n: 38, titulo: 'Polka', texto: ['Para las corcheas usa poco arco, cerca de la mitad.'], minutos: 7 },
    ],
    cancion: { id: 'c-jacques', texto: ['Las corcheas llegan en el compás cinco. Si alguien te acompaña, puede entrar dos compases después: es un canon.'] },
    listo: 'la polka salga pareja con el maestro en velocidad lenta',
  },
  {
    titulo: 'vals y marcha', meta: 'Dar carácter: uno gira, la otra camina.',
    ideas: [{
      titulo: 'El carácter está en el apoyo', minutos: 2,
      texto: ['En el vals pesa el primer tiempo y los otros dos son livianos.', 'En la marcha pesan el uno y el tres, con pasos firmes.', 'Camina por el cuarto mientras oyes las dos voces.'],
    }],
    ejercicios: [
      { n: 39, titulo: 'Vals', texto: ['En el compás seis la nota larga llega en el segundo tiempo. No la adelantes.'], minutos: 7 },
      { n: 40, titulo: 'Marcha', texto: ['Las corcheas van ligadas de a dos: dos arcos para cuatro notas.'], minutos: 8 },
    ],
    cancion: { id: 'c-macdonald', texto: ['Tócala como una marcha alegre. En la parte de los animales las corcheas van cortas, con poco arco.'] },
    listo: 'alguien pueda decir cuál es el vals y cuál la marcha al oírte',
  },
  {
    titulo: 'notas con puntillo', meta: 'Sostener tres tiempos en un solo arco.',
    ideas: [{
      titulo: 'Qué hace el puntillo', minutos: 3, lamina: 'figuras',
      texto: ['El punto agrega la mitad de lo que vale la nota: una blanca de dos tiempos pasa a tres.', 'En 3/4 llena el compás entero. Empieza con poco arco y guarda para el final.'],
    }],
    ejercicios: [
      { n: 41, titulo: 'Moderato', texto: ['Una nota por compás. Busca que suene igual al comienzo y al final.'], minutos: 7 },
      { n: 42, titulo: 'Vals largo', texto: ['Tiene treinta y dos compases, casi siempre con una ligadura por compás. Estudia cada parte por separado.'], minutos: 9 },
    ],
    cancion: { id: 'c-alegria', texto: ['El compás cuatro trae una negra con puntillo: vale un tiempo y medio, y la corchea entra justo después.'] },
    listo: 'una blanca con puntillo te dure sin que tiemble el arco',
  },
  {
    titulo: 'compases de 3/8 y 6/8', meta: 'Contar en corcheas y ligar de a tres.',
    ideas: [{
      titulo: 'Cuando la corchea es el tiempo', minutos: 3, libro: 'Practíquese esta pieza, primero sin ligar las notas.',
      texto: ['En 3/8 cuentas tres corcheas por compás. En 6/8, seis, en dos grupos de tres.', 'La negra con puntillo vale tres corcheas.', 'En la app, la entrada del maestro se cuenta en corcheas: tres golpes en 3/8 y seis en 6/8.'],
    }],
    ejercicios: [
      { n: 43, titulo: 'Allegretto en 3/8', texto: ['Primero tócalo suelto. Cuando esté afinado, liga las tres notas en un arco.'], minutos: 9 },
      { n: 44, titulo: 'Allegretto en 6/8', texto: ['Siente dos pulsos grandes por compás, como al mecerte.'], minutos: 8 },
    ],
    cancion: { id: 'c-bote', texto: ['Está en 6/8: siente dos pulsos por compás, como al remar. También funciona como canon.'] },
    listo: 'puedas ligar tres notas parejas en un arco',
  },
  {
    titulo: 'ligar entre cuerdas', meta: 'Cambiar de cuerda dentro del mismo arco.',
    ideas: [{
      titulo: 'Rodar de una cuerda a otra', minutos: 3, lamina: 'contacto',
      texto: ['El arco no se levanta: el codo baja o sube y el arco rueda sobre las cuerdas.', 'Acércate a la otra cuerda antes de cambiar, para que el movimiento sea pequeño.', 'El dedo de la segunda nota debe estar puesto antes de que llegue el arco.'],
    }],
    ejercicios: [
      { n: 45, titulo: 'entre la y mi', texto: ['Si y sol, do y la, re y si: pares en cuerdas vecinas. Ensáyalos primero en pizzicato.'], minutos: 8 },
      { n: 46, titulo: 'saltos más amplios', texto: ['Empieza con una nota suelta antes del primer compás, con el arco hacia arriba.', 'Con el maestro entras en el cuarto tiempo, después de tres golpes.'], minutos: 9 },
    ],
    cancion: { id: 'c-gracia', texto: ['Las corcheas ligadas van de mi, en la cuerda re, a do, en la cuerda sol: el cambio que acabas de estudiar.', 'Empieza con una nota suelta, con el arco hacia arriba.'] },
    listo: 'el cambio de cuerda no suene a dos notas a la vez',
  },
  {
    titulo: 'la escala de do mayor', meta: 'Unir todo lo aprendido en una escala.',
    ideas: [{
      titulo: 'Una escala, dos digitaciones', minutos: 3, lamina: 'dedo4',
      texto: ['Subes con cuerdas al aire: re y la llevan cero.', 'Bajas con el meñique: la y re llevan cuatro, sin cambiar de cuerda antes de tiempo.', 'Es la mejor forma de empezar cada práctica de aquí en adelante.'],
    }],
    ejercicios: [
      { n: 47, titulo: 'la escala', texto: ['Una redonda por nota: cuatro tiempos en un arco. Aquí no hay repeticiones.'], minutos: 6 },
      { n: 48, titulo: 'la escala hecha melodía', texto: ['En la segunda parte bajas hasta la cuerda sol. El re del compás once va con el meñique.'], minutos: 8 },
    ],
    cancion: { id: 'c-paz', texto: ['Comienza con la escala de do mayor bajando, completa. Ya la sabes: solo cambia el ritmo.'] },
    listo: 'toques la escala completa afinada, sin mirar los números',
  },
  {
    titulo: 'dos piezas para mostrar', meta: 'Cerrar la primera etapa del libro con dos piezas completas.',
    ideas: [{
      titulo: 'Prepárate para tocar ante alguien', minutos: 2,
      texto: ['Elige una de las dos piezas y tócala tres días seguidos, completa y sin parar.', 'Grábala y compárala con la grabación de tu primera clase.', 'Si te equivocas frente a otros, sigue: casi nadie lo nota si no te detienes.'],
    }],
    ejercicios: [
      { n: 49, titulo: 'por casi todo el violín', texto: ['Sube desde do hasta el si agudo. Es el recorrido más largo hasta ahora.'], minutos: 8 },
      { n: 50, titulo: 'cierre en 2/4', texto: ['Negra y dos corcheas, casi siempre. Mantén el pulso cuando cambies a la cuerda sol.'], minutos: 8 },
    ],
    cancion: { id: 'c-cascabel', texto: ['Una que todos reconocen, para cerrar tu presentación.'] },
    listo: 'hayas tocado una de ellas para otra persona',
  },
];

export const DEL_LIBRO = [...DEL_LIBRO_1, ...DEL_LIBRO_2];

const minuscula = t => t[0].toLowerCase() + t.slice(1);

/** Pasos de un ejercicio: uno, o uno por tramo si la pieza es larga. */
function pasosDe(e) {
  if (e.tramos) return e.tramos.map(([desde, hasta, texto]) => ({
    tipo: 'serie', minutos: 6, titulo: `N.º ${e.n}: compases ${desde} a ${hasta}`, ejercicio: e.n, tramo: [desde, hasta], texto,
  }));
  const titulo = e.titulo ? `N.º ${e.n}: ${/^[A-Z][a-z]+( |$)/.test(e.titulo) && Number(e.n) > 50 ? e.titulo : minuscula(e.titulo)}` : ejercicio(e.n).titulo;
  return [{ tipo: 'serie', minutos: e.minutos || 5, titulo, ejercicio: e.n, libro: e.libro, texto: e.texto }];
}

/** Arma los pasos: afinar, repasar, idea nueva, ejercicios, tocar con el maestro y cerrar. */
export function claseDelLibro(c, i) {
  const numeros = c.ejercicios.map(e => e.n), enteros = numeros.filter(Number.isInteger);
  const [desde, hasta] = [enteros[0], enteros.at(-1)];
  const idea = ({ antesDe, ...x }) => ({ tipo: 'leer', ...x });
  const previo = DEL_LIBRO[i - 1]?.ejercicios.at(-1), anterior = c.calienta ?? (previo?.tramos ? null : previo?.n);
  const siguiente = DEL_LIBRO[i + 1];
  const cancion = c.cancion && PARTITURAS.find(p => p.id === c.cancion.id);
  return {
    id: `clase-${i + 2}`,
    titulo: `Clase ${i + 2}: ${c.titulo}`,
    detalle: `Wohlfahrt, n.º ${desde}${hasta === desde ? '' : hasta === desde + 1 ? ` y ${hasta}` : ` a ${hasta}`}${cancion ? `, y ${cancion.titulo}` : ''}`,
    meta: c.meta,
    necesitas: 'Violín, arco con resina, el libro abierto en estos ejercicios y, si puedes, audífonos.',
    pasos: [
      { tipo: 'afinar', minutos: 3, titulo: 'Afina las cuatro cuerdas', texto: ['La primero, y luego re, sol y mi.', 'Con la afinación justa sabrás si el dedo cayó bien.'] },
      ...(c.calienta ? [{ tipo: 'serie', minutos: 4, titulo: `Calienta con el n.º ${anterior}`, ejercicio: anterior, texto: ['Es la escala que más se parece a la pieza de hoy. Un arco lento por nota.'] }]
        : anterior ? [{ tipo: 'serie', minutos: 3, titulo: `Calienta con el n.º ${anterior}`, ejercicio: anterior, texto: ['Es de la clase anterior. Tócalo lento, buscando buen sonido más que velocidad.'] }] : []),
      ...c.ideas.filter(x => !x.antesDe).map(idea),
      ...c.ejercicios.flatMap(e => [...c.ideas.filter(x => x.antesDe === e.n).map(idea), ...pasosDe(e)]),
      ...(cancion ? [{ tipo: 'serie', minutos: 5, titulo: `Canción: ${cancion.titulo}`, ejercicio: cancion.id, texto: c.cancion.texto }] : []),
      {
        tipo: 'duo', minutos: c.ejercicios.some(e => e.tramos) ? 8 : 5, titulo: 'Toca acompañado', ejercicios: [...enteros, ...(cancion ? [cancion.id] : [])],
        texto: ['Elige una pieza y pulsa «Solo el acompañamiento». Cuenta los golpes y entra.', 'Si te pierdes, no pares: espera el siguiente compás. Aquí la app no te corrige.'],
      },
      { tipo: 'leer', minutos: 1, titulo: 'Cierra bien', texto: ['Afloja el arco y limpia la resina.', 'Anota cuál ejercicio te costó más: mañana empieza por ese.'] },
    ],
    tarea: [
      'Quince minutos al día, cinco días: afinar, el ejercicio más difícil y uno que ya te salga.',
      'Toca cada pieza varias veces seguidas y despacio, como pide Wohlfahrt en su prólogo.',
      siguiente ? `Estás listo para la clase ${i + 3} cuando ${c.listo}.` : `Terminas el método cuando ${c.listo}. Para seguir, busca un profesor que te enseñe la tercera posición y el vibrato.`,
    ],
  };
}
