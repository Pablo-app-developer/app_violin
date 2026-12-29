# Violín al oído

Clases guiadas para aprender violín desde cero. Escucha por el micrófono, muestra en un diapasón dónde cae el dedo y dice si la nota está alta o baja.

- **Clase:** dos clases por pasos, con temporizador y lectura en voz alta. La 1 enseña a sacar sonido; la 2 trae los ejercicios 1 a 4 de Wohlfahrt, Op. 38, con la voz del maestro. Las siguientes seguirán el libro.
- **Afinar:** reconoce la cuerda y dice si hay que apretarla o aflojarla.
- **Practicar:** ocho lecciones en primera posición, de las cuerdas al aire al *Himno a la alegría*, con pentagrama.
- **Progreso:** qué notas cuestan más y cómo cambia la afinación cada día.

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
| `js/detector.js` | Calcula la frecuencia que suena (algoritmo YIN) |
| `js/notas.js` | Cuerdas, dedos, frecuencias y lugar en el pentagrama |
| `js/lecciones.js` | Las lecciones |
| `js/clases.js` | Las clases guiadas |
| `js/metodo.js` | Ejercicios del libro, con las voces de alumno y maestro |
| `js/laminas.js` | Ilustraciones de las clases |
| `js/progreso.js` | Registro de práctica |
| `js/dibujo.js` | Diapasón y pentagrama en SVG |
| `js/nube.js` | Copia del progreso en la cuenta, solo si se abre dentro de Claude |
| `js/audio.js` | Micrófono y notas de referencia |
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

Las clases están en `js/clases.js`; al comienzo del archivo se explican los tipos de paso. Los ejercicios del libro se copian en `js/metodo.js`, que también explica su notación.

## Fuentes

Desde la clase 2, los ejercicios son de Franz Wohlfahrt, *Easiest Elementary Method for Beginners*, Op. 38 (Carl Fischer, 1882), en dominio público. Las lecciones de Practicar y los textos de las clases son propios, salvo las citas marcadas. *Estrellita* es una melodía tradicional y el *Himno a la alegría* es de Beethoven. Para seguir en papel: [Wohlfahrt, Op. 38](https://imslp.org/wiki/Leichtester_Anfang_im_Violinspiel,_Op.38_(Wohlfahrt,_Franz)) y [Ševčík, Op. 6](https://imslp.org/wiki/Violin_School_for_Beginners,_Op.6_(%C5%A0ev%C4%8D%C3%ADk,_Otakar)), en IMSLP.
