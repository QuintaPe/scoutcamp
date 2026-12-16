import { inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, PreloadingStrategy, Route, ViewTransitionInfo } from '@angular/router';
import { EMPTY, Observable } from 'rxjs';
import { AuthService } from '@app/auth/services/auth.service';
import { ROLES } from '@utils/constants';

const pathOf = (route: ActivatedRouteSnapshot | null): string => {
  const segments: string[] = [];
  for (; route; route = route.firstChild) {
    segments.push(...route.url.map(({ path }) => path));
  }
  return segments.join('/');
};

/** Sin fundido cuando solo cambian los criterios de búsqueda: es la misma página. */
export function skipSamePage({ transition, from, to }: ViewTransitionInfo): void {
  if (pathOf(from) === pathOf(to)) {
    transition.skipTransition();
  }
}

/**
 * Descarga las demás secciones cuando la primera ya se ve, para que entrar en ellas
 * sea inmediato. Las zonas privadas, solo la de quien ha accedido.
 */
@Injectable({ providedIn: 'root' })
export class RolePreloading implements PreloadingStrategy {
  private authService = inject(AuthService);

  preload({ path }: Route, load: () => Observable<any>): Observable<any> {
    const isPrivate = ROLES.includes(path ?? '');
    return isPrivate && path !== this.authService.user?.role ? EMPTY : load();
  }
}
