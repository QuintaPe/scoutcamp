export interface NavItem {
  icon: string;
  /** Clave de traducción. */
  label: string;
  /** Ruta dentro de la zona del rol (/user, /manager, /admin). */
  path: string;
}

const PROFILE: NavItem = { icon: 'person', label: 'user.profile', path: 'profile' };
const MAIL: NavItem = { icon: 'mail', label: 'internalMail.internalMail', path: 'conversations' };

/** Secciones de cada rol: las usan el menú lateral y el de usuario. */
export const NAV_ITEMS: Record<string, NavItem[]> = {
  user: [
    { icon: 'sticky_note_2', label: 'user.myBookings', path: 'bookings' },
    { icon: 'favorite_border', label: 'campsite.favorites', path: 'favorites' },
    MAIL,
    PROFILE,
  ],
  manager: [
    { icon: 'forest', label: 'user.myCampings', path: 'campings' },
    MAIL,
    PROFILE,
  ],
  admin: [
    { icon: 'forest', label: 'campsite.campsites', path: 'campings' },
    { icon: 'sticky_note_2', label: 'common.bookings', path: 'bookings' },
    { icon: 'group', label: 'common.users', path: 'users' },
    MAIL,
    PROFILE,
  ],
};
