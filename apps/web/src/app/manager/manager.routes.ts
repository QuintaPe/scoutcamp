import { Routes } from '@angular/router';

import { MANAGER_ROUTES } from '@app/core/routes';



import { canExit } from '@app/core/guards/role.guard';



const {
  CAMPINGS,
  NEW_CAMPING,
  EDIT_CAMPING,
  VIEW_CAMPING,
  PROFILE,
  CONVERSATIONS,
  CONVERSATION,
  CAMPING_CONVERSATION,
} = MANAGER_ROUTES;


export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('../core/components/left-menu/left-menu.component').then((m) => m.LeftMenuComponent),
    children: [
      { path: CAMPINGS.path, loadComponent: () => import('./pages/camping/my-campings.component').then(m => m.MyCampingsComponent) },
      { path: NEW_CAMPING.path, loadComponent: () => import('./pages/create-camping/create-camping.component').then(m => m.CreateCampingComponent), canDeactivate: [canExit] },
      { path: EDIT_CAMPING.path, loadComponent: () => import('./pages/create-camping/create-camping.component').then(m => m.CreateCampingComponent), canDeactivate: [canExit] },
      { path: VIEW_CAMPING.path, loadComponent: () => import('./pages/camping-management/camping-management.component').then(m => m.CampingManagementComponent) },
      { path: PROFILE.path, loadComponent: () => import('./pages/edit-account/edit-account.component').then(m => m.EditAccountComponent) },
      { path: CONVERSATIONS.path, loadComponent: () => import('./pages/manager-conversations/manager-conversations.component').then(m => m.ManagerConversationsComponent) },
      { path: CONVERSATION.path, loadComponent: () => import('@app/user/pages/user-conversation/user-conversation.component').then(m => m.UserConversationComponent) },
      { path: CAMPING_CONVERSATION.path, loadComponent: () => import('@app/user/pages/user-conversation/user-conversation.component').then(m => m.UserConversationComponent) },
      { path: '**', redirectTo: CAMPINGS.path },
    ],
  }
];
