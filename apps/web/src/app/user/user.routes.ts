import { Routes } from '@angular/router';




import { USER_ROUTES } from '@app/core/routes';


const {
  PROFILE,
  BOOKINGS,
  FAVORITE_CAMPINGS,
  CONVERSATIONS,
  CONVERSATION,
} = USER_ROUTES;

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../core/components/left-menu/left-menu.component').then((m) => m.LeftMenuComponent),
    children: [
      { path: PROFILE.path, loadComponent: () => import('./pages/user-profile/user-profile.component').then(m => m.UserProfileComponent) },
      { path: BOOKINGS.path, loadComponent: () => import('./pages/user-bookings/user-bookings.component').then(m => m.UserBookingsComponent) },
      { path: FAVORITE_CAMPINGS.path, loadComponent: () => import('./pages/camping-favorites/campings-favorites.component').then(m => m.CampingsFavoritesComponent) },
      { path: CONVERSATIONS.path, loadComponent: () => import('./pages/user-conversations/user-conversations.component').then(m => m.UserConversationsComponent) },
      { path: CONVERSATION.path, loadComponent: () => import('./pages/user-conversation/user-conversation.component').then(m => m.UserConversationComponent) },
      { path: '**', redirectTo: '/' },
    ],
  },
];
