import { getFullName } from '@utils/functions';

/** Celda principal con la foto, el nombre y el lugar de un campamento. */
export const campingMedia = (camping?: { name: string; images?: string[]; location?: { locality?: string } }) => ({
  image: camping?.images?.[0],
  title: camping?.name ?? '—',
  subtitle: camping?.location?.locality,
});

/** Celda principal con el avatar y el nombre de una persona. */
export const userMedia = (user?: any, subtitle?: string) => ({
  avatar: true,
  image: user?.attributes?.avatar?._id ?? user?.attributes?.avatar,
  title: getFullName(user?.attributes),
  subtitle,
});
