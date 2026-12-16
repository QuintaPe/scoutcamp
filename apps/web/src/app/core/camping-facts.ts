interface Hours { from: string; to: string }
interface Contact { phone: string; email: string }

// Antes el formulario guardaba estos valores de relleno sin preguntar: no son datos.
const isFillerHours = ({ from, to }: Hours) => from === '00:00' && to === '01:00';

/** Franja horaria de entrada o salida; null si no se ha indicado. */
export function hoursOf(hours?: Hours | null): Hours | null {
  return hours?.from && hours.to && !isFillerHours(hours) ? hours : null;
}

/** Contacto del campamento, sin lo que no se haya indicado; null si no hay nada. */
export function contactOf(contact?: Contact | null): Contact | null {
  const phone = contact?.phone && contact.phone !== '1' ? contact.phone : '';
  const email = contact?.email && contact.email !== 'a' ? contact.email : '';
  return phone || email ? { phone, email } : null;
}
