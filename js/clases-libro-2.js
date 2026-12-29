// Clases 19 a 51: siguen, en su orden, los ejercicios 51 a 114 de Wohlfahrt, Op. 38.
// Mismo formato que clases-libro.js, con dos añadidos:
//   calienta: ejercicio para empezar, si no es el último de la clase anterior
//   tramos:   en piezas largas, [compás inicial, compás final, texto]; cada tramo es un paso
export const DEL_LIBRO_2 = [
  {
    titulo: 'contar los silencios', meta: 'Entrar a tiempo después de callar.',
    ideas: [{
      titulo: 'El silencio también se toca', minutos: 3, lamina: 'silencios',
      texto: ['Cada silencio dura lo mismo que su figura. Cuéntalo por dentro, sin parar el pulso.', 'Usa ese tiempo para llevar el arco al lugar donde vas a entrar.', 'En el pentagrama, el signo cuadrado indica arco hacia abajo, y la V, hacia arriba.'],
    }],
    ejercicios: [
      { n: 51, titulo: 'el maestro empieza', texto: ['El primer compás es del maestro: tú callas cuatro tiempos y entras en el segundo.', 'Fíjate en la dirección del arco después de cada silencio.'] },
      { n: 52, titulo: 'respira en el uno', texto: ['El silencio cae en el primer tiempo. Respira ahí y entra en el dos.'] },
      { n: 53, titulo: 'media frase cada uno', texto: ['En el compás 5 entras en el segundo tiempo, con el arco hacia arriba.'] },
    ],
    listo: 'entres a tiempo en el n.º 51 sin mirar el conteo',
  },
  {
    titulo: 'conversar con el maestro', meta: 'Callar, escuchar y responder.',
    ideas: [{
      titulo: 'Escucha antes de entrar', minutos: 2,
      texto: ['En estas piezas las dos voces se turnan. Lo que oyes te dice cuándo y cómo entrar.', 'Primero pulsa «Oír las dos voces» y sigue tu parte con el dedo.'],
    }],
    ejercicios: [
      { n: 54, titulo: 'pregunta y respuesta', texto: ['Tú empiezas y el maestro responde. En el compás 5 bajas hasta sol al aire.'] },
      { n: 55, titulo: 'silencios de corchea', texto: ['Está en 3/8. Cuenta «un, dos, tres» y entra en el dos.'] },
      { n: 56, titulo: 'todo junto', texto: ['El maestro toca solo el primer compás. Hacia el final hay ligaduras que saltan de si a sol: prepara el dedo antes.'], minutos: 7 },
    ],
    listo: 'toques el n.º 56 con el maestro sin perder la entrada',
  },
  {
    titulo: 'dos cuerdas a la vez', meta: 'Sacar un sonido parejo de dos cuerdas vecinas.',
    ideas: [{
      titulo: 'Un codo para dos cuerdas', minutos: 4, lamina: 'contacto',
      texto: ['Pon el codo a una altura intermedia, hasta que el arco descanse en las dos cuerdas. No aprietes más: reparte el peso.', 'Empieza con dos cuerdas al aire y escucha si alguna se apaga.', 'Curva bien el dedo que pisa, para que no roce la cuerda de al lado.', 'La app oye las dos notas por separado: te dice si falta una o cuál está desafinada.'],
    }],
    ejercicios: [
      { n: 57, titulo: 'la al aire con la cuerda mi', texto: ['La al aire suena todo el tiempo y los dedos se mueven en mi.'], minutos: 6 },
      { n: 58, titulo: 're al aire con la cuerda la', texto: ['Tú acompañas y el maestro lleva la melodía de vals. Toca liviano.'], minutos: 6 },
      { n: 59, titulo: 'sol al aire con la cuerda re', texto: ['Las cuerdas graves piden un arco más lento. Sube el codo.'], minutos: 6 },
    ],
    listo: 'las dos cuerdas suenen igual de fuertes durante un arco completo',
  },
  {
    titulo: 'sostenidos y bemoles', meta: 'Correr un dedo medio tono y volver a su sitio.',
    ideas: [{
      titulo: 'Tres signos nuevos', minutos: 4, lamina: 'signos',
      texto: ['El sostenido sube la nota medio tono: el mismo dedo se corre hacia el puente.', 'El bemol la baja medio tono: el dedo se corre hacia la voluta.', 'El becuadro la devuelve a su lugar. Cada signo vale hasta el final del compás.'],
    }],
    ejercicios: [
      { n: 60, titulo: 'fa♯ y do♯', texto: ['En el compás 3, fa♯ es el segundo dedo separado del primero.', 'La segunda parte empieza con dobles cuerdas.'], minutos: 7 },
      { n: 61, titulo: 'ida y vuelta', texto: ['Sol y fa♯ van pegados. En el segundo compás fa es natural: el primer dedo vuelve junto a la cejilla.'], minutos: 7 },
    ],
    listo: 'se oiga clara la diferencia entre fa y fa♯',
  },
  {
    titulo: 'una mazurka', meta: 'Leer signos dentro del compás y dar carácter con el arco.',
    ideas: [{
      titulo: 'Puntos y acentos', minutos: 3,
      texto: ['Un punto sobre la nota pide un sonido corto: detén el arco sin levantarlo de la cuerda.', 'El signo > pide un ataque más marcado, no una nota más larga.', 'La mazurka es una danza polaca en tres tiempos que no siempre se apoya en el uno.'],
    }],
    ejercicios: [
      { n: 62, titulo: 'Mazurka', texto: ['En los compases 2 y 4 el acento cae en el segundo tiempo.', 'Las negras con punto van cortas; las blancas acentuadas, con todo su valor.'], minutos: 8 },
      { n: 63, titulo: 'do♯ y do, fa♯ y fa', texto: ['Antes de tocar, recorre la pieza y nombra en voz alta cada nota alterada.'], minutos: 8 },
    ],
    listo: 'toques la mazurka sin detenerte en las notas alteradas',
  },
  {
    titulo: 'sol mayor', meta: 'Tocar la escala en dos octavas con fa♯.',
    ideas: [{
      titulo: 'La armadura', minutos: 4, lamina: 'manoSol',
      texto: ['El sostenido junto a la clave vale para toda la pieza: cada fa es fa♯.', 'En la cuerda re es el segundo dedo, separado del primero. En mi es el primero, separado de la cejilla.', 'Las otras notas no cambian de lugar.'],
    }],
    ejercicios: [
      { n: 64, titulo: 'la escala', texto: ['Al subir usas el meñique en re, la y mi; al bajar, las cuerdas al aire.', 'Una redonda por arco. Escucha cada octava.'], minutos: 7 },
      { n: '64b', texto: ['Solo tres notas de la escala: sol, si y re. Escucha cómo encajan.'], minutos: 3 },
      { n: '64c', texto: ['Las mismas notas, seguidas. Repítelo hasta que el cambio de cuerda no se note.'], minutos: 3 },
      { n: 65, titulo: 'la escala en movimiento', texto: ['Corcheas que suben desde sol al aire. Usa poco arco en cada una.'], minutos: 7 },
    ],
    listo: 'toques las dos octavas afinadas, de memoria',
  },
  {
    titulo: 'semicorcheas', meta: 'Tocar cuatro notas por tiempo, sueltas y parejas.',
    ideas: [{
      titulo: 'Cuatro en un tiempo', minutos: 4, lamina: 'rapidas',
      texto: ['Dos semicorcheas ocupan una corchea; cuatro, una negra.', 'El brazo casi no se mueve: trabajan la muñeca y los dedos, a la mitad del arco.', 'Di «ta-ca-ta-ca» al ritmo del pulso antes de tocar.', 'Al practicar nota por nota, la app cuenta las repetidas como una sola.'],
    }],
    ejercicios: [
      { n: 66, titulo: 'en 3/8', texto: ['Dos semicorcheas y luego corcheas. Mantén el mismo tamaño de arco.'], minutos: 6 },
      { n: 67, titulo: 'en 2/4', texto: ['Cuatro semicorcheas en la misma nota. La segunda parte las pide en dos cuerdas a la vez.'], minutos: 6 },
      { n: 68, titulo: 'semicorcheas que suben', texto: ['Ahora cada semicorchea es una nota distinta: estúdialo primero como si fueran negras.'], minutos: 7 },
    ],
    listo: 'el n.º 67 salga parejo con el maestro en velocidad lenta',
  },
  {
    titulo: 'notas prolongadas', meta: 'Sostener una nota más allá de su figura, incluso de un compás a otro.',
    ideas: [{
      titulo: 'La ligadura que no cambia de nota', minutos: 3,
      texto: ['Cuando la curva une dos notas iguales, no se tocan dos: la primera sigue sonando.', 'Suma sus valores: una blanca unida a una negra dura tres tiempos, igual que una blanca con puntillo.', 'No des impulso al arco al llegar a la segunda.'],
    }],
    ejercicios: [
      { n: 69, titulo: 'con puntillo', texto: ['Tres tiempos y dos corcheas. Guarda arco para llegar a ellas.'], minutos: 6 },
      { n: 70, titulo: 'lo mismo, escrito de otra forma', texto: ['Es la melodía del n.º 69. Debe sonar igual: solo cambia la escritura.'], minutos: 6 },
      { n: 71, titulo: 'de un compás a otro', texto: ['Empieza con el arco hacia arriba. Las notas prolongadas cruzan la barra: sigue contando el uno por dentro.'], minutos: 7 },
    ],
    listo: 'los n.º 69 y 70 suenen idénticos',
  },
  {
    titulo: 'síncopas', meta: 'Poner la nota larga donde no se espera.',
    ideas: [{
      titulo: 'Contra el pulso', minutos: 3,
      texto: ['En una síncopa la nota larga empieza en un tiempo débil y el oído la siente adelantada.', 'Marca el pulso con el pie mientras cantas el ritmo: corta, larga, corta.', 'La nota larga lleva más arco y un poco más de peso.'],
    }],
    ejercicios: [
      { n: 72, titulo: 'negra, blanca, negra', texto: ['La blanca entra en el segundo tiempo y la última negra se prolonga al compás siguiente.'], minutos: 8 },
      { n: 73, titulo: 'corchea, negra, corchea', texto: ['El mismo ritmo, el doble de rápido. Termina las frases con una nota corta.'], minutos: 8 },
    ],
    listo: 'mantengas el pie parejo durante todo el n.º 73',
  },
  {
    titulo: 're mayor', meta: 'Sumar do♯ y sentir el segundo dedo junto al tercero.',
    ideas: [{
      titulo: 'Dos sostenidos', minutos: 3, lamina: 'manoRe',
      texto: ['Fa y do son sostenidos en toda la pieza.', 'En las cuerdas re y la, el segundo dedo va pegado al tercero.', 'Es la posición de muchas canciones para violín, porque re y la suenan al aire.'],
    }],
    ejercicios: [
      { n: 74, titulo: 'la escala', texto: ['Una octava, de re al aire al tercer dedo en la.'], minutos: 5 },
      { n: '74b', texto: ['Re, fa♯, la y re. Compara el re agudo con la cuerda al aire.'], minutos: 3 },
      { n: 75, titulo: 'semicorcheas ligadas de a dos', texto: ['Las dos primeras de cada grupo van en un arco; las otras, sueltas.'], minutos: 8 },
    ],
    listo: 'do♯ caiga siempre junto al re',
  },
  {
    titulo: 'tresillos', meta: 'Repartir un tiempo en tres partes iguales.',
    ideas: [{
      titulo: 'Tres en un tiempo', minutos: 3, lamina: 'rapidas',
      texto: ['El 3 sobre el grupo indica que esas tres corcheas caben en una negra.', 'Di «plá-ta-no» en cada pulso: las tres sílabas duran lo mismo.', 'El libro deja de escribir el 3 después de unos compases; la app lo pone siempre.'],
    }],
    ejercicios: [
      { n: 76, titulo: 'tresillos y negras', texto: ['Alterna tres notas y una en el mismo tiempo. No corras en los tresillos.'], minutos: 8 },
      { n: 77, titulo: 'negra con puntillo', texto: ['Una nota de tiempo y medio, y una corchea que entra a mitad del segundo.'], minutos: 7 },
    ],
    listo: 'pases de negras a tresillos sin cambiar el pulso',
  },
  {
    titulo: 'mi menor', meta: 'Tocar tu primera escala menor y cantar una frase lenta.',
    ideas: [{
      titulo: 'Una escala que cambia al bajar', minutos: 4, lamina: 'manoSol',
      texto: ['Lleva la misma armadura que sol mayor, pero descansa en mi.', 'Al subir, do y re son sostenidos; al bajar, vuelven a ser naturales.', 'Esos cambios no están en la armadura: el libro los escribe junto a las notas.'],
    }],
    ejercicios: [
      { n: 78, titulo: 'la escala', texto: ['Re♯ es el tercer dedo muy cerca de mi. Al bajar, retrocede.'], minutos: 5 },
      { n: '78b', texto: ['Mi, sol, si y mi. El último es la cuerda al aire.'], minutos: 3 },
      { n: 79, titulo: 'Moderato', texto: ['Crece al subir y suaviza al bajar, como marcan los reguladores del libro.'], minutos: 7 },
      { n: 80, titulo: 'Andante', texto: ['Lento y cantado. En el compás 11 hay un silencio corto y tres notas con la dirección del arco indicada.'], minutos: 6 },
    ],
    listo: 'la escala suene distinta al subir y al bajar',
  },
  {
    titulo: 'la mayor', meta: 'Estirar el tercer dedo hasta sol♯.',
    ideas: [{
      titulo: 'Tres sostenidos', minutos: 3, lamina: 'manoLa',
      texto: ['Fa, do y sol son sostenidos.', 'En las cuerdas sol y re, el tercer dedo se estira hacia el puente, lejos del segundo.', 'En mi, sol♯ es el segundo dedo pegado al tercero.'],
    }],
    ejercicios: [
      { n: 81, titulo: 'la escala', texto: ['Dos octavas desde el primer dedo en la cuerda sol. Compara cada la con la cuerda al aire.'], minutos: 7 },
      { n: '81b', texto: ['La, do♯ y mi por todo el violín.'], minutos: 3 },
      { n: '81c', texto: ['Mantén el codo suelto: cruzas las cuatro cuerdas en dos compases.'], minutos: 3 },
      { n: 82, titulo: 'escalas que bajan', texto: ['Cuatro corcheas por compás. La segunda parte empieza con dobles cuerdas.'], minutos: 6 },
      { n: 83, titulo: 'cuatro notas en un arco', texto: ['Reparte el arco en cuatro partes iguales. Los dedos caen y se levantan sin golpear.'], minutos: 7 },
    ],
    listo: 'sol♯ quede afinado sin buscarlo',
  },
  {
    titulo: 'la menor', meta: 'Combinar una escala menor con tresillos.',
    ideas: [{
      titulo: 'Menor sin armadura', minutos: 3,
      texto: ['La menor no lleva signos junto a la clave, como do mayor.', 'Al subir, fa y sol son sostenidos; al bajar, naturales.', 'Sol♯ tira hacia la: casi se tocan.'],
    }],
    ejercicios: [
      { n: 84, titulo: 'la escala', texto: ['Dos octavas. Di en voz alta «sostenido» o «natural» antes de cada fa y cada sol.'], minutos: 7 },
      { n: '84b', texto: ['La, do y mi. Compáralo con el arpegio del n.º 81: solo cambia el do.'], minutos: 3 },
      { n: '84c', texto: ['Las mismas notas, seguidas y sin detener el arco.'], minutos: 3 },
      { n: 85, titulo: 'tresillos ligados', texto: ['Empieza con tres notas en un arco hacia arriba, antes del primer compás.', 'Los puntos y las ligaduras se alternan: corto, ligado, corto.'], minutos: 9 },
    ],
    listo: 'el n.º 85 suene ligero, con los tresillos parejos',
  },
  {
    titulo: 'corchea con puntillo', meta: 'Hacer nítido el ritmo de larga y corta.',
    ideas: [{
      titulo: 'Larga y muy corta', minutos: 3, lamina: 'rapidas',
      texto: ['La corchea con puntillo ocupa tres cuartas partes del tiempo; la semicorchea, la que falta.', 'El error común es tocarlo como un tresillo. La corta va pegada a la nota que sigue.', 'Con ligadura y punto, las dos van en el mismo arco, con una pequeña pausa entre ellas.'],
    }],
    ejercicios: [
      { n: 86, titulo: 'ligadas de a dos', texto: ['En el compás 7 las ligaduras se corren: la nota corta se une a la larga que sigue.'], minutos: 8 },
      { n: 87, titulo: 'en el mismo arco, separadas', texto: ['Detén el arco un instante antes de la semicorchea y sigue en la misma dirección.'], minutos: 9 },
    ],
    listo: 'nadie confunda tu puntillo con un tresillo',
  },
  {
    titulo: 'fa mayor', meta: 'Acercar el primer dedo a la cejilla para tocar si♭.',
    ideas: [{
      titulo: 'El primer bemol', minutos: 3, lamina: 'manoFa',
      texto: ['Si es bemol en toda la pieza.', 'En la cuerda la, el primer dedo retrocede hasta quedar pegado a la cejilla. Mueve el dedo, no la mano.', 'En sol, el segundo va pegado al primero. En mi, el cuarto se acerca al tercero.'],
    }],
    ejercicios: [
      { n: 88, titulo: 'la escala', texto: ['Una octava, de fa a fa. El si♭ suele quedar alto: compáralo con el del maestro.'], minutos: 5 },
      { n: '88b', texto: ['Fa, la, do y fa. Al subir, la va al aire; al bajar, con el meñique.'], minutos: 3 },
      { n: 89, titulo: 'imitar al maestro', texto: ['El maestro te contesta con corcheas. En la segunda parte respondes tú con una figura parecida.'], minutos: 8 },
      { n: 90, titulo: 'Moderato en tres', texto: ['Corcheas ligadas de a dos y ritmos con puntillo. En la segunda parte aparece si natural.'], minutos: 8 },
    ],
    listo: 'pases de si♭ a si natural sin mover la mano',
  },
  {
    titulo: 're menor', meta: 'Tocar un Andante con frases largas.',
    ideas: [{
      titulo: 'Cantar con el arco', minutos: 3, lamina: 'manoFa',
      texto: ['Tiene la misma armadura que fa mayor. Al subir la escala, si es natural y do es sostenido.', 'En un tempo lento se oye todo: cuida el comienzo y el final de cada nota.', 'Piensa en una frase cantada y respira donde respiraría un cantante.'],
    }],
    ejercicios: [
      { n: 91, titulo: 'la escala', texto: ['Do♯ va pegado a re. Al bajar, do y si vuelven a su lugar.'], minutos: 5 },
      { n: '91b', texto: ['Re, fa, la y re. Suena más oscuro que el de re mayor por una sola nota: fa.'], minutos: 3 },
      { n: 92, titulo: 'Andante', texto: ['La primera frase regresa hacia el final. Tócala igual las dos veces.', 'Al final, las notas cortas alternan una cuerda grave y una aguda.'], minutos: 11 },
    ],
    listo: 'toques el n.º 92 completo sin afanarte',
  },
  {
    titulo: 'tocar en eco', meta: 'Sostener tu parte mientras el maestro te imita.',
    ideas: [{
      titulo: 'Una voz persigue a la otra', minutos: 2,
      texto: ['El maestro entra un compás después con lo mismo que tú tocaste.', 'No lo sigas: tu pulso es el que manda. Si te distraes, vuelve al paso anterior y toca solo.'],
    }],
    ejercicios: [
      { n: 93, titulo: 'eco en re menor', texto: ['Dos semicorcheas y una corchea en un arco; luego, notas cortas.', 'En el compás 5 tú callas y el maestro toca solo.'], minutos: 12 },
    ],
    listo: 'el eco del maestro no te haga perder el pulso',
  },
  {
    titulo: 'si bemol mayor', meta: 'Mantener el primer dedo pegado a la cejilla en dos cuerdas.',
    ideas: [{
      titulo: 'Dos bemoles', minutos: 3, lamina: 'manoSib',
      texto: ['Si y mi son bemoles.', 'En re y en la, el primer dedo vive junto a la cejilla y los demás conservan su sitio.', 'Mi♭ agudo se toca con el cuarto dedo en la cuerda la, un poco más atrás de lo normal.'],
    }],
    ejercicios: [
      { n: 94, titulo: 'la escala', texto: ['Dos octavas, desde el segundo dedo en la cuerda sol hasta el cuarto en mi.'], minutos: 7 },
      { n: '94b', texto: ['Si♭, re y fa. Re sube con el meñique y baja al aire.'], minutos: 3 },
      { n: '94c', texto: ['Seis corcheas por compás, sin acentuar los cambios de cuerda.'], minutos: 3 },
      { n: 95, titulo: 'Allegro moderato', texto: ['Hacia el final, la primera nota de cada grupo lleva acento y las otras tres se apoyan en ella.'], minutos: 7 },
      { n: 96, titulo: 'Allegretto', texto: ['Cuatro notas ligadas y dos sueltas. En la segunda parte callas un compás entero.'], minutos: 7 },
    ],
    listo: 'mi♭ y si♭ caigan afinados en la primera pasada',
  },
  {
    titulo: 'sol menor', meta: 'Recorrer todo el violín en una tonalidad menor.',
    ideas: [{
      titulo: 'Bemoles que se vuelven naturales', minutos: 3, lamina: 'manoSib',
      texto: ['La armadura es la de si bemol mayor. Al subir la escala, mi es natural y fa es sostenido.', 'Al bajar vuelven mi♭ y fa natural.', 'En la partitura verás los signos justo antes de esas notas.'],
    }],
    ejercicios: [
      { n: 97, titulo: 'la escala', texto: ['Dos octavas desde sol al aire. Anticipa el cambio al llegar arriba.'], minutos: 7 },
      { n: '97b', texto: ['Sol, si♭ y re en las cuatro cuerdas.'], minutos: 3 },
      { n: '97c', texto: ['Igual que en las otras escalas: parejo antes que rápido.'], minutos: 3 },
      { n: 98, titulo: 'notas largas', texto: ['Redondas que se prolongan al compás siguiente. Es un buen ejercicio de sonido.'], minutos: 6 },
      { n: 99, titulo: 'Andante', texto: ['Empieza en la cuerda sol, con poco volumen. Cierra con dos cuerdas a la vez.'], minutos: 8 },
    ],
    listo: 'una redonda te dure cuatro tiempos con el mismo sonido',
  },
  {
    titulo: 'mi bemol mayor', meta: 'Tocar la última tonalidad del libro.',
    ideas: [{
      titulo: 'Tres bemoles', minutos: 3, lamina: 'manoMib',
      texto: ['Si, mi y la son bemoles.', 'La♭ es el cuarto dedo en re, pegado al tercero, o el tercero en mi, pegado al segundo.', 'La cuerda la al aire casi no se usa: escucha con más atención.'],
    }],
    ejercicios: [
      { n: 100, titulo: 'la escala', texto: ['Una octava. Casi todo queda en las cuerdas re y la.'], minutos: 5 },
      { n: '100b', texto: ['Mi♭, sol, si♭ y mi♭.'], minutos: 3 },
      { n: 101, titulo: 'seis notas en un arco', texto: ['Un arco por compás. Ve despacio con el arco y ligero con los dedos.'], minutos: 7 },
      { n: 102, titulo: 'semicorcheas en arpegio', texto: ['Cada compás dibuja un acorde. Estúdialo lento y agrupa de a cuatro.'], minutos: 8 },
    ],
    listo: 'el n.º 101 salga con un solo arco por compás',
  },
  {
    titulo: 'la primera pieza larga', meta: 'Estudiar por tramos una pieza de treinta y seis compases.', calienta: 84,
    ideas: [{
      titulo: 'Ejercicios de mayor duración', minutos: 3,
      texto: ['Así llama el libro a las doce piezas que faltan. Usan solo tonalidades que ya conoces.', 'La app numera los compases sobre el pentagrama. En el libro hay números grandes para retomar con el maestro: son otros.', 'Trabaja un tramo por día. Une los tramos cuando cada uno salga sin parar.'],
    }],
    ejercicios: [{
      n: 103, titulo: 'Allegro moderato en la menor',
      tramos: [
        [1, 19, ['Cuatro notas en un arco y una blanca. En el compás 9, sol♯ se prolonga: sostenlo antes de seguir.']],
        [20, 36, ['Hasta el compás 27 acompañas con dos cuerdas mientras el maestro canta: toca suave.', 'Desde el 29 tienes la frase con la que el maestro abrió la pieza.']],
      ],
    }],
    listo: 'toques el n.º 103 completo con el maestro',
  },
  {
    titulo: 'ligereza en 6/8', meta: 'Mantener notas cortas y vivas durante toda una pieza.', calienta: 64,
    ideas: [{
      titulo: 'Corto no es fuerte', minutos: 2,
      texto: ['Las notas con punto usan muy poco arco, cerca de la mitad.', 'Siente dos pulsos por compás. Si cuentas seis, la pieza se vuelve pesada.'],
    }],
    ejercicios: [{
      n: 104, titulo: 'Allegretto en sol mayor',
      tramos: [
        [1, 14, ['En el compás 3 hay seis semicorcheas en un solo arco: empieza despacio.']],
        [15, 31, ['Del compás 17 al 20 acompañas con las cuerdas re y la.', 'En el 21, un re♯ largo sube a mi: el dedo va muy cerca de la nota siguiente.']],
        [32, 44, ['Vuelve el comienzo. El compás 38 sube en semicorcheas desde mi: es el más difícil, repítelo aparte.']],
      ],
    }],
    listo: 'las notas cortas sigan ligeras en la última página',
  },
  {
    titulo: 'melodía y acompañamiento', meta: 'Cambiar de papel dentro de la misma pieza.', calienta: 91,
    ideas: [{
      titulo: 'Quién lleva la melodía', minutos: 2,
      texto: ['Cuando tienes corcheas ligadas, casi siempre cantas tú. Cuando tienes dos cuerdas a la vez, acompañas.', 'Acompañar es tocar un poco más suave que el maestro y escucharlo.'],
    }],
    ejercicios: [{
      n: 105, titulo: 'Allegro moderato en re menor',
      tramos: [
        [1, 16, ['Arranca con una corchea hacia arriba. Desde el compás 9, una nota corta se liga al compás siguiente.']],
        [17, 32, ['Primero cantas; desde el compás 25 acompañas con las cuerdas sol y re.']],
        [33, 47, ['En los compases 42 y 43, cada corchea se parte en dos semicorcheas.', 'El final junta re al aire y su octava.']],
      ],
    }],
    listo: 'se note quién canta y quién acompaña',
  },
  {
    titulo: 'un Andante amplio', meta: 'Dirigir frases largas con un arco tranquilo.', calienta: 88,
    ideas: [{
      titulo: 'Dos ligadas y dos cortas', minutos: 2,
      texto: ['En el acompañamiento, las cuatro notas van en el mismo arco: dos unidas y dos separadas.', 'El arco no se detiene del todo; solo suelta un poco la presión entre una y otra.'],
    }],
    ejercicios: [{
      n: 106, titulo: 'Andante en fa mayor',
      tramos: [
        [1, 16, ['Cantas ocho compases y luego acompañas.', 'En el 15 y el 16, sol al aire suena sin parar mientras los dedos se mueven en re.']],
        [17, 34, ['Dos cuerdas en corcheas y después una frase con puntillo.', 'La última nota, do, se prolonga: déjala morir.']],
      ],
    }],
    listo: 'el paso de cantar a acompañar no se sienta brusco',
  },
  {
    titulo: 'primera y segunda casilla', meta: 'Repetir una parte y saltar al final correcto.', calienta: 47,
    ideas: [{
      titulo: 'Dos finales', minutos: 2,
      texto: ['La primera vez tocas la casilla 1 y vuelves al comienzo.', 'La segunda vez saltas la casilla 1 y sigues en la 2.', 'Al tocar acompañado, la app hace ese recorrido por ti.'],
    }],
    ejercicios: [{
      n: 107, titulo: 'Allegro en do mayor',
      tramos: [
        [1, 22, ['Dos notas largas con acento para abrir. En el compás 17, do es sostenido solo por un momento.']],
        [23, 43, ['El compás 34 es la primera casilla y el 35, la segunda.']],
        [44, 57, ['Es lo mismo que tocaste del compás 9 al 22.']],
        [58, 75, ['Regresa el comienzo. Las notas cortas desde el 68 cierran la pieza.']],
      ],
    }],
    listo: 'hagas la repetición sin dudar',
  },
  {
    titulo: 'una danza en si bemol', meta: 'Sostener la síncopa con brillo.', calienta: 94,
    ideas: [{
      titulo: 'Dos cuerdas en semicorcheas', minutos: 2,
      texto: ['Suelta la muñeca y mantén el codo quieto, a la altura de las dos cuerdas.', 'Si el brazo se tensa, toca la mitad de las notas hasta que se relaje.'],
    }],
    ejercicios: [{
      n: 108, titulo: 'Allegretto en si bemol mayor',
      tramos: [
        [1, 16, ['Corchea, negra, corchea: el ritmo del n.º 73. Empieza con el arco hacia arriba.']],
        [17, 36, ['Del compás 28 al 35 tocas re al aire junto con la cuerda la.']],
        [37, 59, ['Vuelve el tema. Al final hay silencios entre golpes de arco: no los acortes.']],
      ],
    }],
    listo: 'los compases en dos cuerdas suenen sin tensión en el brazo',
  },
  {
    titulo: 'contrastes en sol menor', meta: 'Pasar de lo enérgico a lo suave.', calienta: 97,
    ideas: [{
      titulo: 'Fuerte y suave', minutos: 2,
      texto: ['Más volumen: arco más rápido y un poco más cerca del puente. Menos: arco más lento y liviano.', 'Mira en el libro dónde dice f (fuerte) y dónde p (suave): la app no muestra esos signos.'],
    }],
    ejercicios: [{
      n: 109, titulo: 'Allegro en sol menor',
      tramos: [
        [1, 16, ['El tresillo del primer compás da la energía. Desde el 9, toca suave.']],
        [17, 29, ['En el compás 25 saltas una octava, de si♭ a si♭, y aparece la♭.']],
        [30, 44, ['Do♯ y si♭ en un mismo arco. El tema vuelve en el 37.']],
        [45, 60, ['Desde el 57, fa♯ y mi natural empujan hacia el final.']],
      ],
    }],
    listo: 'se oiga la diferencia entre fuerte y suave',
  },
  {
    titulo: 'un vals largo', meta: 'Mantener el giro del vals en sesenta y un compases.', calienta: 78,
    ideas: [{
      titulo: 'Pensar de a dos compases', minutos: 2,
      texto: ['No cuentes cada negra: siente un pulso por compás y agrúpalos de a dos.', 'Las dos notas con punto bajo una ligadura van en el mismo arco, separadas con suavidad.'],
    }],
    ejercicios: [{
      n: 110, titulo: 'Tempo di valzer en mi menor',
      tramos: [
        [1, 16, ['Dos corcheas ligadas y dos negras cortas en un arco. Varias notas se prolongan al compás siguiente.']],
        [17, 39, ['Entre el 27 y el 35 acompañas: sol al aire con la cuerda re.', 'Luego saltas de la grave a la con el meñique.']],
        [40, 61, ['El mismo salto, una octava más arriba. El tema regresa en el 48.']],
      ],
    }],
    listo: 'puedas tocarlo pensando en un solo pulso por compás',
  },
  {
    titulo: 'octavas y puntillos', meta: 'Tocar con firmeza en dos cuerdas.', calienta: 91,
    ideas: [{
      titulo: 'La octava se afina sola', minutos: 2,
      texto: ['Re al aire y el tercer dedo en la forman una octava. Cuando está justa, las dos notas parecen una.', 'Toca primero cada nota por separado y luego juntas.'],
    }],
    ejercicios: [{
      n: 111, titulo: 'Allegro moderato en re menor',
      tramos: [
        [1, 16, ['Tres notas cortas antes del primer compás. El puntillo en dos cuerdas va en un solo arco.']],
        [17, 32, ['Si♭ grave y agudo a la vez: primer dedo en la, cuarto en mi.', 'Desde el 25, dos notas alternadas en un arco: es un fondo suave.']],
        [33, 40, ['El maestro toca tu tema del comienzo y tú lo acompañas en dos cuerdas, con toda la fuerza.']],
      ],
    }],
    listo: 'las octavas suenen como una sola nota',
  },
  {
    titulo: 'dos voces en un violín', meta: 'Sostener una nota mientras otra canta.', calienta: 74,
    ideas: [{
      titulo: 'Un dedo quieto y otro que se mueve', minutos: 2,
      texto: ['En el primer compás, fa♯ se queda en la cuerda re y la melodía sube en la cuerda la.', 'La app dibuja la nota sostenida en cada acorde, para que veas qué suena a la vez.'],
    }],
    ejercicios: [{
      n: 112, titulo: 'Moderato en re mayor',
      tramos: [
        [1, 25, ['No levantes el dedo que sostiene. Después vienen compases enteros en un arco.']],
        [26, 36, ['Si en la cuerda la con el primer dedo y si agudo con el cuarto, a la vez.', 'Del 30 al 32 hay síncopas en dos cuerdas.']],
        [37, 56, ['Regresa la frase grave. Termina con un arpegio de re mayor.']],
      ],
    }],
    listo: 'la nota sostenida no se corte cuando la otra se mueve',
  },
  {
    titulo: 'brillo en la mayor', meta: 'Combinar todo lo aprendido con el arco suelto.', calienta: 81,
    ideas: [{
      titulo: 'Resistencia', minutos: 2,
      texto: ['Esta pieza tiene muchas semicorcheas en dos cuerdas. Descansa entre tramos.', 'El hombro derecho debe seguir abajo y suelto hasta el final.'],
    }],
    ejercicios: [{
      n: 113, titulo: 'Allegretto en la mayor',
      tramos: [
        [1, 16, ['Tres corcheas ligadas y una nota larga. Las semicorcheas en dos cuerdas llegan en el 14.']],
        [17, 32, ['Semicorcheas ligadas de a dos y, desde el 25, acompañamiento en do♯, re y mi.']],
        [33, 44, ['Una respuesta en el registro agudo y el tema por última vez.', 'La nota final lleva calderón: sostenla lo que quieras.']],
      ],
    }],
    listo: 'llegues al final sin cansancio en el brazo',
  },
  {
    titulo: 'la última pieza del libro', meta: 'Cerrar el método con una pieza completa ante alguien.', calienta: 100,
    ideas: [{
      titulo: 'Prepara tu presentación', minutos: 3,
      texto: ['La primera parte se repite. Decide de antemano si la segunda vez la harás más suave.', 'Tócala tres días seguidos completa, sin detenerte aunque te equivoques.', 'Grábala y compárala con el audio de tu primera clase.'],
    }],
    ejercicios: [{
      n: 114, titulo: 'Allegro non tanto en mi bemol mayor',
      tramos: [
        [1, 14, ['Un comienzo decidido. Desde el compás 5 acompañas con dos notas que se alternan entre cuerdas.']],
        [15, 32, ['El color se oscurece y aparece si natural. En el 30 y el 31 hay do♭ con la♭: ensáyalos aparte.']],
        [33, 49, ['Vuelve el tema. En el 45 cada corchea se parte en dos semicorcheas.', 'Las últimas dobles cuerdas son mi♭ y su octava.']],
      ],
    }],
    listo: 'hayas tocado el n.º 114 para otra persona',
  },
];
