const VARIANTS = { a: 'aáàäâã', e: 'eéèëê', i: 'iíìïî', o: 'oóòöôõ', u: 'uúùüû', n: 'nñ', c: 'cç' };

// Palabra → patrón que no distingue acentos, con los caracteres especiales escapados.
const toPattern = (word) =>
  word
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[aeiounc]/gi, (letter) => `[${VARIANTS[letter.toLowerCase()]}]`);

// Condición de Mongo: cada palabra buscada tiene que estar en alguno de los campos.
export function textSearch(search, fields) {
  const words = typeof search === 'string' ? search.trim().slice(0, 100).split(/\s+/).filter(Boolean) : [];
  return words.length
    ? { $and: words.map((word) => ({ $or: fields.map((field) => ({ [field]: new RegExp(toPattern(word), 'i') })) })) }
    : {};
}
