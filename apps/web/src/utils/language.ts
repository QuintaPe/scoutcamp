export const LANGS = ['es', 'en', 'fr', 'de'];

/** Primer idioma disponible de la lista; inglés si no hay ninguno. */
export const pickLang = (...candidates: (string | null | undefined)[]): string =>
  candidates.find((lang) => !!lang && LANGS.includes(lang)) ?? 'en';
