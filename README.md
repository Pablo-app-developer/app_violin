# Violín al oído

Clases guiadas para aprender violín desde cero. Escucha por el micrófono, muestra en un diapasón dónde cae el dedo y dice si la nota está alta o baja.

- **Clase:** 51 clases por pasos, con temporizador y lectura en voz alta. La 1 enseña a sacar sonido. De la 2 a la 51 siguen, en orden, los 114 ejercicios de Wohlfahrt, Op. 38, con la voz del maestro para tocar acompañado. Catorce terminan con una canción tradicional. En las piezas largas, cada paso es un tramo.
- **Dedos:** dónde poner guías (cintas) en el diapasón según el tamaño del violín, cómo comprobarlas con el micrófono, un mapa de notas por tonalidad y cómo apoyar la mano.
- **Afinar:** reconoce la cuerda y dice si hay que apretarla o aflojarla.
- **Practicar:** ocho lecciones en primera posición, de las cuerdas al aire al *Himno a la alegría*, con pentagrama.
- **Tocar a tempo:** en los ejercicios y canciones, da unos segundos para ubicarse, cuenta la entrada y al final marca qué notas entraron antes, tarde o no sonaron. También hay metrónomo.
- **Progreso:** qué notas cuestan más, cómo cambia la afinación cada día y cómo va el ritmo de cada pieza.

Mientras hay una clase abierta, pide al navegador que no apague la pantalla.

El sonido se analiza en el navegador: no se graba ni se envía a ningún servidor. El progreso se guarda en el navegador que uses.

## Usarla en tu computador

```bash
git clone https://github.com/Pablo-app-developer/app_violin.git
cd app_violin
python -m http.server 8000
```

Abre <http://localhost:8000> en Chrome y pulsa **Activar micrófono**. No funciona abriendo `index.html` con doble clic: los módulos y el micrófono necesitan `localhost` o `https`.

No hay nada que instalar ni compilar. Las fuentes vienen de Google Fonts; sin internet se usan las del sistema.

## Pruebas

```bash
npm test
```

Requiere Node.js 22 o posterior, sin dependencias. Las pruebas usan sonido generado, no grabaciones de un violín real.

## Estructura

| Archivo | Qué hace |
|---|---|
| `js/detector.js` | Calcula la frecuencia que suena (algoritmo YIN) y, en dobles cuerdas, mide cada nota (Goertzel). En una octava no puede saber si falta la nota aguda |
| `js/notas.js` | Cuerdas, dedos, frecuencias y lugar en el pentagrama |
| `js/lecciones.js` | Las lecciones |
| `js/clases.js` | La clase 1 y la lista de clases |
| `js/clases-libro.js` | Las clases 2 a 18, y cómo se arma cada clase del libro |
| `js/clases-libro-2.js` | Las clases 19 a 51 |
| `js/libro.js` | Ejercicios 1 a 50, con las voces de alumno y maestro |
| `js/libro-2.js` | Ejercicios 51 a 114 y 15 arpegios; al comienzo explica su notación y tres erratas corregidas |
| `js/canciones.js` | Las 14 melodías tradicionales |
| `js/metodo.js` | Lee esa notación y calcula cuerda, dedo y tiempos |
| `js/laminas.js` | Ilustraciones de las clases |
| `js/progreso.js` | Registro de práctica |
| `js/guias.js` | Distancias de las guías y la mano en cada tonalidad |
| `js/afinador.js` | Qué girar y hacia dónde al afinar cada cuerda |
| `js/ritmo.js` | Compara lo que sonó con lo escrito: entradas, duración y silencios |
| `js/pantalla.js` | Mantiene la pantalla encendida |
| `js/dibujo.js` | Diapasón y pentagrama en SVG |
| `js/nube.js` | Copia del progreso en la cuenta, solo si se abre dentro de Claude |
| `js/audio.js` | Micrófono, notas de referencia y metrónomo |
| `js/app.js` | Une todo: vistas, avance y consejos |

## Agregar una lección

Añade un elemento a la lista de `js/lecciones.js`. Cada nota es una cuerda (`S`, `R`, `L`, `M`) y un dedo (`0` a `3`):

```js
{
  id: 'mi-leccion', titulo: 'Mi lección', detalle: 'Una línea corta',
  consejo: 'Qué cuidar al tocarla.',
  notas: leer('L0 L1 L2 L1 L0'),
},
```

## Agregar una clase

Transcribe los ejercicios en `js/libro-2.js` (la notación se explica al comienzo) y describe la clase en `js/clases-libro-2.js`. Los tipos de paso están explicados en `js/clases.js`. `npm test` avisa si un compás no suma sus tiempos.

## Fuentes

Desde la clase 2, los ejercicios son de Franz Wohlfahrt, *Easiest Elementary Method for Beginners*, Op. 38 (Carl Fischer, 1882), en dominio público. Las lecciones de Practicar y los textos de las clases son propios, salvo las citas marcadas. Las canciones son melodías tradicionales o de dominio público, escritas aquí desde cero con acompañamiento propio. Para seguir en papel: [Wohlfahrt, Op. 38](https://imslp.org/wiki/Leichtester_Anfang_im_Violinspiel,_Op.38_(Wohlfahrt,_Franz)) y [Ševčík, Op. 6](https://imslp.org/wiki/Violin_School_for_Beginners,_Op.6_(%C5%A0ev%C4%8D%C3%ADk,_Otakar)), en IMSLP.
