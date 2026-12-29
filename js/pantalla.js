// Evita que la pantalla se apague durante la clase. El navegador puede negarlo: batería baja,
// permisos, o un sitio que abre la app dentro de otra página.
let candado = null, pidiendo = false, negado = false;

export const pantallaNegada = () => negado;

/** Se llama cada segundo: el navegador suelta la pantalla al cambiar de pestaña y hay que volver a pedirla. */
export async function cuidarPantalla(necesaria) {
  if (!necesaria) {
    candado?.release().catch(() => {});
    candado = null;
    return;
  }
  if (candado || pidiendo || negado || document.hidden) return;
  if (!navigator.wakeLock) { negado = true; return; }
  pidiendo = true;
  try {
    const nuevo = await navigator.wakeLock.request('screen');
    nuevo.addEventListener('release', () => { if (candado === nuevo) candado = null; });
    candado = nuevo;
  } catch {
    negado = !document.hidden;
  }
  pidiendo = false;
}
