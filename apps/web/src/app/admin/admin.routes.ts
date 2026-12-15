import { Routes } from '@angular/router';




import { ADMIN_ROUTES } from '@app/core/routes';



const {
  CAMPINGS,
  BOOKINGS,
  USERS,
  PROFILE,
  CONVERSATIONS,
  CONVERSATION,
} = ADMIN_ROUTES;


export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../core/components/left-menu/left-menu.component').then((m) => m.LeftMenuComponent),
    children: [
      { path: CAMPINGS.path, loadComponent: () => import('./pages/admin-campings/admin-campings.component').then(m => m.AdminCampingsComponent) },
      { path: BOOKINGS.path, loadComponent: () => import('./pages/admin-bookings/admin-bookings.component').then(m => m.AdminBookingsComponent) },
      { path: USERS.path, loadComponent: () => import('./pages/admin-users/admin-users.component').then(m => m.AdminUsersComponent) },
      { path: PROFILE.path, loadComponent: () => import('./pages/admin-profile/admin-profile.component').then(m => m.AdminProfileComponent) },
      { path: CONVERSATIONS.path, loadComponent: () => import('./pages/admin-conversations/admin-conversations.component').then(m => m.AdminConversationsComponent) },
      { path: CONVERSATION.path, loadComponent: () => import('@app/user/pages/user-conversation/user-conversation.component').then(m => m.UserConversationComponent) },
      { path: '**', redirectTo: PROFILE.path },
    ],
  }
];
