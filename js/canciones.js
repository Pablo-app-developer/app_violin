// Melodías tradicionales o de dominio público, escritas para esta app en do o en sol,
// con las mismas posiciones de los dedos que usa el libro en sus primeros 50 ejercicios.
// La notación del alumno es la de libro.js. `acordes` da la armonía de cada compás; si hay
// varios, se reparten el compás por igual. El acompañamiento se genera en metodo.js.
export const PARTITURAS = [
  {
    id: 'c-panecillos', titulo: 'Hot Cross Buns', aire: 'Tradicional inglesa', compas: '4/4',
    alumno: 'B3 A3 G3_ | B3 A3 G3_ | G3 G3 G3 G3 | A3 A3 A3 A3 | B3 A3 G3_',
    acordes: 'G | G | G | D | G',
  },
  {
    id: 'c-corderito', titulo: 'Mary tenía un corderito', aire: 'Tradicional estadounidense', compas: '4/4',
    alumno: 'B3 A3 G3 A3 | B3 B3 B3_ | A3 A3 A3_ | B3 D4 D4_ | B3 A3 G3 A3 | B3 B3 B3 B3 | A3 A3 B3 A3 | G3=',
    acordes: 'G | G | D | G | G | G | D | G',
  },
  {
    id: 'c-claro', titulo: 'Au clair de la lune', aire: 'Tradicional francesa', compas: '4/4',
    alumno: 'C4 C4 C4 D4 | E4_ D4_ | C4 E4 D4 D4 | C4= | C4 C4 C4 D4 | E4_ D4_ | C4 E4 D4 D4 | C4= | D4 D4 D4 D4 | A3_ A3_ | D4 C4 B3 A3 | G3= | C4 C4 C4 D4 | E4_ D4_ | C4 E4 D4 D4 | C4=',
    acordes: 'C | C G | C G | C | C | C G | C G | C | Dm | Am | G | G | C | C G | C G | C',
  },
  {
    id: 'c-hans', titulo: 'Hänschen klein', aire: 'Tradicional alemana', compas: '4/4',
    alumno: 'G4 E4 E4_ | F4 D4 D4_ | C4 D4 E4 F4 | G4 G4 G4_ | G4 E4 E4_ | F4 D4 D4_ | C4 E4 G4 G4 | C4= | D4 D4 D4 D4 | D4 E4 F4_ | E4 E4 E4 E4 | E4 F4 G4_ | G4 E4 E4_ | F4 D4 D4_ | C4 E4 G4 G4 | C4=',
    acordes: 'C | G | C | C | C | G | C G | C | G | G | C | C | C | G | C G | C',
  },
  {
    id: 'c-estrellita', titulo: 'Estrellita', aire: 'Tradicional francesa', compas: '4/4',
    alumno: 'C4 C4 G4 G4 | A4* A4* G4_ | F4 F4 E4 E4 | D4 D4 C4_ | G4 G4 F4 F4 | E4 E4 D4_ | G4 G4 F4 F4 | E4 E4 D4_ | C4 C4 G4 G4 | A4* A4* G4_ | F4 F4 E4 E4 | D4 D4 C4_',
    acordes: 'C | F C | F C | G C | C F | C G | C F | C G | C | F C | F C | G C',
  },
  {
    id: 'c-rhody', titulo: 'Go Tell Aunt Rhody', aire: 'Tradicional estadounidense', compas: '4/4',
    alumno: 'E4_ E4 D4 | C4_ C4_ | D4_ D4 F4 | E4 D4 C4_ | G4_ G4 F4 | E4_ E4_ | D4 C4 D4 E4 | C4=',
    acordes: 'C | C | G | C | C | C | G | C',
  },
  {
    id: 'c-wenceslao', titulo: 'El buen rey Wenceslao', aire: 'Melodía de 1582', compas: '4/4',
    alumno: 'C4 C4 C4 D4 | C4 C4 G3_ | (A3 G3) (A3 B3) | C4_ C4_ | C4 C4 C4 D4 | C4 C4 G3_ | (A3 G3) (A3 B3) | C4_ C4_ | (G4 F4) (E4 D4) | (E4 D4) C4_ | (A3 G3) (A3 B3) | C4_ C4_ | G3 G3 A3 B3 | C4 C4 D4_ | (G4 F4) (E4 D4) | C4_ F4_ | C4=',
    acordes: 'C | C | F G | C | C | C | F G | C | C G | C | F G | C | C G | C G | C G | C F | C',
  },
  {
    id: 'c-jacques', titulo: 'Frère Jacques', aire: 'Tradicional francesa', compas: '4/4',
    alumno: 'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4_ | E4 F4 G4_ | G4/ A4/ G4/ F4/ E4 C4 | G4/ A4/ G4/ F4/ E4 C4 | C4 G3 C4_ | C4 G3 C4_',
    acordes: 'C | C | C | C | C | C | C | C',
  },
  {
    id: 'c-macdonald', titulo: 'El viejo MacDonald', aire: 'Tradicional estadounidense', compas: '4/4',
    alumno: 'C4 C4 C4 G3 | A3 A3 G3_ | E4 E4 D4 D4 | C4_ - G3 | C4 C4 C4 G3 | A3 A3 G3_ | E4 E4 D4 D4 | C4_ - G3/ G3/ | C4 C4 C4 G3/ G3/ | C4 C4 C4_ | C4/ C4/ C4 C4/ C4/ C4 | C4/ C4/ C4/ C4/ C4 C4 | C4 C4 C4 G3 | A3 A3 G3_ | E4 E4 D4 D4 | C4=',
    acordes: 'C | F C | C G | C | C | F C | C G | C | C | C | C | C | C | F C | C G | C',
  },
  {
    id: 'c-alegria', titulo: 'Himno a la alegría', aire: 'Ludwig van Beethoven, 1824', compas: '4/4',
    alumno: 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4. D4/ D4_ | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4. C4/ C4_ | D4 D4 E4 C4 | D4 E4/ F4/ E4 C4 | D4 E4/ F4/ E4 D4 | C4 D4 G3_ | E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4. C4/ C4_',
    acordes: 'C | G | C | C G | C | G | C | G C | G C | G C | G C | C G | C | G | C | G C',
  },
  {
    id: 'c-bote', titulo: 'Row, Row, Row Your Boat', aire: 'Tradicional, publicada en 1852', compas: '6/8',
    alumno: 'C4. C4. | C4 D4/ E4. | E4 D4/ E4 F4/ | G4_. | C5/ C5/ C5/ G4/ G4/ G4/ | E4/ E4/ E4/ C4/ C4/ C4/ | G4 F4/ E4 D4/ | C4_.',
    acordes: 'C | C | C | C | C | C | G | C',
  },
  {
    id: 'c-gracia', titulo: 'Sublime gracia', aire: 'Melodía «New Britain», 1829', compas: '3/4', anacrusa: 1,
    alumno: 'G3 | C4_ (E4/ C4/) | E4_ D4 | C4_ A3 | G3_ G3 | C4_ (E4/ C4/) | E4_ D4 | G4_. | G4_ E4 | G4_ (E4/ C4/) | E4_ D4 | C4_ A3 | G3_ G3 | C4_ (E4/ C4/) | E4_ D4 | C4_. | C4_',
    acordes: '- | C | C | F | C | C | C C G | G | C | C | C | F | C | C | C C G | C | C',
  },
  {
    id: 'c-paz', titulo: 'Al mundo paz', aire: 'Lowell Mason, 1839', compas: '4/4',
    alumno: 'C5_ B4. A4/ | G4_. F4 | E4_ D4_ | C4_. G4 | A4_. A4 | B4_. B4 | C5_. C5 | C5 B4 A4 G4 | G4. F4/ E4 C5 | C5 B4 A4 G4 | G4. F4/ E4 E4 | E4 E4 E4 E4/ F4/ | G4_. F4/ E4/ | D4 D4 D4 D4/ E4/ | F4_. E4/ D4/ | C4 C5_ A4 | G4. F4/ E4 F4 | E4_ D4_ | C4=',
    acordes: 'C G | C | C G | C | F | G | C | C | C | C | C | C | C | G | G | C C C F | C | C G | C',
  },
  {
    id: 'c-cascabel', titulo: 'Jingle Bells', aire: 'James Lord Pierpont, 1857 (estribillo)', compas: '4/4',
    alumno: 'E4 E4 E4_ | E4 E4 E4_ | E4 G4 C4. D4/ | E4= | F4 F4 F4. F4/ | F4 E4 E4 E4/ E4/ | E4 D4 D4 E4 | D4_ G4_ | E4 E4 E4_ | E4 E4 E4_ | E4 G4 C4. D4/ | E4= | F4 F4 F4. F4/ | F4 E4 E4 E4/ E4/ | G4 G4 F4 D4 | C4=',
    acordes: 'C | C | C | C | F | C | G | G | C | C | C | C | F | C | G | C',
  },
];
