/**
 * Convierte un objeto en una cadena de consulta para ser utilizado en una URL
 *
 * @param {object} params - El objeto a convertir
 * @returns {string} - La cadena de consulta resultante
 */
export function transformGetParams(params: Record<string, any>): string {
  const queryString = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
    .map((key) => `${key}=${encodeURIComponent(JSON.stringify(params[key]))}`)
    .join('&');

  return queryString ? `?${queryString}` : '';
}

/** Fecha corta en números: «04/01/2027». */
export function formatDate(value: string | Date): string {
  const date = new Date(value);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

export function daysBetweenDates(auxExitDate: Date, auxEntryDate: Date): number {
  const exitDate = new Date(auxExitDate);
  const entryDate = new Date(auxEntryDate);

  const diff = exitDate.getTime() - entryDate.getTime();
  return Math.floor(diff / 86400000);
}

export function formatNumber(x: number | string, opts: any = {}) {
  const formatNumber = Number(x).toLocaleString('es-ES', {
    minimumFractionDigits: opts.decimals || 2,
    maximumFractionDigits: opts.decimals || 2,
  });

  return formatNumber + (opts.currency || '');
}

export function getFullName(user: any) {
  return `${user?.firstname || ''} ${user?.lastname || ''}`;
}

/** Fecha corta con el día de la semana: «lun, 4 ene 2027». */
export function formatDay(date: string | Date, lang: string = 'es'): string {
  return new Intl.DateTimeFormat(lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));
}

/** Fechas de una estancia: «30 dic 2026 – 2 ene 2027», sin repetir lo que coincide. */
export function formatRange(start: string | Date, end: string | Date, lang: string = 'es'): string {
  return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).formatRange(new Date(start), new Date(end));
}
