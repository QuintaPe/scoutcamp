const pad = (n) => String(n).padStart(2, '0');

// Fecha en formato dd/mm/aaaa, para los correos.
export function formatDate(value) {
  const date = new Date(value);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

// Indexa una lista por una de sus claves.
export function arrayToObj(arr, key = '_id') {
  return Object.fromEntries(arr.map((item) => [item[key], item]));
}

export function daysBetweenDates(exitDate, entryDate) {
  return Math.floor((new Date(exitDate) - new Date(entryDate)) / 86_400_000);
}
