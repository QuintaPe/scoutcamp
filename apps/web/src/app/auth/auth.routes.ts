import { inject } from '@angular/core';
import { Routes } from '@angular/router';

import { AuthService } from './services/auth.service';

import { AUTH_ROUTES } from '@app/core/routes';
import { allowedRole } from '@app/core/guards/role.guard';

const {
  LOGIN,
  SIGNUP,
  SIGNUP_MANAGER,
  LOGOUT,
  FORGOT_PASSWORD,
  RECOVERY_PASSWORD,
} = AUTH_ROUTES;

export const routes: Routes = [
  { path: LOGIN.path, loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent), canActivate: [() => allowedRole('guest')] },
  { path: SIGNUP.path, loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent), canActivate: [() => allowedRole('guest')] },
  { path: SIGNUP_MANAGER.path, loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent), canActivate: [() => allowedRole('guest')] },
  { path: FORGOT_PASSWORD.path, loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent), canActivate: [() => allowedRole('guest')] },
  { path: RECOVERY_PASSWORD.path, loadComponent: () => import('./pages/auth/auth.component').then(m => m.AuthComponent), canActivate: [() => allowedRole('guest')] },
  // Cierra la sesión y redirige al login (lo hace logout()).
  { path: LOGOUT.path, children: [], canActivate: [() => (inject(AuthService).logout(), false)] },
  { path: '**', redirectTo: LOGIN.path },
];
