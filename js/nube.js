// Copia del progreso en la cuenta de la persona. Solo existe cuando la app se abre como
// artefacto de Claude; en cualquier otro sitio no hace nada y queda el almacenamiento local.
let documento = null;

/** @returns progreso guardado, null si no hay, o undefined si la nube no está disponible */
export async function abrirNube() {
  try {
    const db = await window.claude?.use?.('db');
    const usuario = await window.claude?.use?.('user');
    const id = usuario && await usuario.id();
    if (!db || !id) return undefined;
    const ref = db.doc(`data/users/${id}/progress`);
    const copia = await ref.get();
    if (copia.metadata?.fromCache) return undefined;
    documento = ref;
    return copia.exists ? JSON.parse(JSON.stringify(copia.data())) : null;
  } catch {
    return undefined;
  }
}

let pendiente = null, ocupada = false;

/** Guarda la última versión; si llegan varias seguidas, escribe una a la vez. */
export async function subir(progreso) {
  if (!documento) return;
  pendiente = JSON.parse(JSON.stringify(progreso));
  if (ocupada) return;
  ocupada = true;
  await new Promise(r => setTimeout(r, 3000));
  while (pendiente) {
    const datos = pendiente;
    pendiente = null;
    try { await documento.set(datos); } catch { /* queda la copia local */ }
  }
  ocupada = false;
}
