import { NavigationError } from '@angular/router';

const RELOAD_KEY = 'staleVersionReload';
/** Cada navegador lo dice a su manera: Chrome, Firefox y Safari (los dos últimos). */
const MISSING_FILE = /dynamically imported module|importing a module script failed|valid javascript mime type/i;

/**
 * Al publicar una versión cambian los nombres de los archivos de cada sección, y una
 * pestaña abierta de antes pide los que ya no existen: el enlace no haría nada.
 * Se carga la página de destino entera, que trae la versión nueva.
 */
export function reloadIfStale({ error, url }: NavigationError): void {
  if (!MISSING_FILE.test(error?.message ?? '')) {
    return;
  }
  // Si acaba de recargarse y sigue fallando, no es la versión (p. ej., no hay conexión).
  if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) < 10000) {
    return;
  }
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  location.assign(url);
}
