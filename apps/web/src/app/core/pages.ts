export interface Page {
  /** Clave de traducción de su nombre; las fichas la cambian por el de verdad al cargar. */
  name: string;
  /** A qué página pertenece. Solo se usa si se entra directamente; sin ella, es una sección. */
  parent?: string;
}

/** Páginas con sitio en la ruta de navegación. Las que no están (acceso, términos) no cuentan como paso. */
export const PAGES: Record<string, Page> = {
  '/': { name: 'common.home' },
  '/campings': { name: 'campsite.campsites' },
  '/campings/:id': { name: 'campsite.campsite', parent: '/campings' },
  '/campings/:id/booking': { name: 'campsite.bookStay', parent: '/campings/:id' },

  '/user/profile': { name: 'user.profile' },
  '/user/bookings': { name: 'user.myBookings' },
  '/user/favorites': { name: 'campsite.favorites' },
  '/user/conversations': { name: 'internalMail.internalMail' },
  '/user/conversations/:id': { name: 'management.conversation', parent: '/user/conversations' },

  '/manager/profile': { name: 'user.profile' },
  '/manager/campings': { name: 'user.myCampings' },
  '/manager/campings/new': { name: 'campsite.createCampsite', parent: '/manager/campings' },
  '/manager/campings/:id': { name: 'campsite.campsite', parent: '/manager/campings' },
  '/manager/campings/:id/edit': { name: 'campsite.updateCampsite', parent: '/manager/campings/:id' },
  '/manager/campings/:id/conversations/:conversation': { name: 'management.conversation', parent: '/manager/campings/:id?tab=messages' },
  '/manager/conversations': { name: 'internalMail.internalMail' },
  '/manager/conversations/:id': { name: 'management.conversation', parent: '/manager/conversations' },

  '/admin/profile': { name: 'user.profile' },
  '/admin/campings': { name: 'campsite.campsites' },
  '/admin/bookings': { name: 'common.bookings' },
  '/admin/users': { name: 'common.users' },
  '/admin/conversations': { name: 'internalMail.internalMail' },
  '/admin/conversations/:id': { name: 'management.conversation', parent: '/admin/conversations' },
};
