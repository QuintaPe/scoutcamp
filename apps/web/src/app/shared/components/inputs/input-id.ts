let lastId = 0;

/** Id único para enlazar cada campo con su etiqueta. */
export const nextInputId = (): string => `input-${++lastId}`;
