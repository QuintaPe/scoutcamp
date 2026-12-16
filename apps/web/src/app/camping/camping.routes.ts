import { loggedIn } from '@app/core/guards/role.guard';
import { Routes } from '@angular/router';
import { CAMPINGS_ROUTES } from '@app/core/routes';





const {
  CAMPING,
  CAMPINGS,
  BOOK_CAMPING,
} = CAMPINGS_ROUTES;

export const routes: Routes = [
  { path: CAMPINGS.path, loadComponent: () => import('./pages/campings-list/campings-list.component').then(m => m.CampingsListComponent) },
  { path: CAMPING.path, loadComponent: () => import('./pages/camping-view/camping-view.component').then(m => m.CampingViewComponent) },
  { path: BOOK_CAMPING.path, loadComponent: () => import('./pages/camping-booking/camping-booking.component').then(m => m.CampingBookingComponent), canActivate: [loggedIn] },
];
