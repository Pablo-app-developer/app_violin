// Qué hacer con la cuerda según lo lejos que esté. Un consejo equivocado aquí puede reventarla.
const CERCA = 60;  // centésimas que se corrigen con el microafinador
const LEJOS = 150; // más allá, si la app detectó la cuerda sola, puede haberse confundido de cuerda

/**
 * @param desvio centésimas; positivo si suena alta
 * @param elegida true si la persona dijo qué cuerda está afinando
 */
export function consejoAfinador(desvio, elegida) {
  const lejos = Math.abs(desvio);
  if (lejos > LEJOS && !elegida) return 'No sé qué cuerda es. No la aprietes: primero pulsa el nombre de la cuerda que estás afinando.';
  if (desvio > LEJOS) return '¡No aprietes más! Está muy alta: afloja la clavija.';
  if (desvio < -LEJOS) return 'Está muy baja: sube con la clavija, de a muy poco, y toca después de cada giro.';
  const cuanto = lejos > 25 ? '' : 'un poquito ';
  if (lejos <= CERCA) return `Está ${cuanto}${desvio > 0 ? 'alta: afloja' : 'baja: aprieta'} el microafinador.`;
  return desvio > 0 ? 'Está alta: afloja un poco la clavija.' : 'Está baja: gira muy poco la clavija y termina con el microafinador.';
}
