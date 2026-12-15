import { Routes } from '@angular/router';
import { allowedRole } from '@guards/role.guard';

export const APP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/components/home/home.component').then((m) => m.HomeComponent),
    pathMatch: 'full',
    canActivate: [() => allowedRole(['user', 'guest'])]
  },
  {
    path: 'terms',
    loadComponent: () => import('./core/components/terms/terms.component').then((m) => m.TermsComponent),
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then((m) => m.routes)
  },
  {
    path: 'campings',
    loadChildren: () => import('./camping/camping.routes').then((m) => m.routes),
  },
  {
    path: 'user',
    loadChildren: () => import('./user/user.routes').then((m) => m.routes),
    canActivate: [() => allowedRole('user')]
  },
  {
    path: 'manager',
    loadChildren: () => import('./manager/manager.routes').then((m) => m.routes),
    canActivate: [() => allowedRole('manager')]
  },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.routes),
    canActivate: [() => allowedRole('admin')]
  },
  {
    path: '**',
    redirectTo: ''
  },
];
