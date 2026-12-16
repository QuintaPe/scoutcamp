import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslatePipe } from '@ngx-translate/core';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { AuthService } from '@auth/services/auth.service';
import { NAV_ITEMS } from '@app/core/navigation';
import { AUTH_ROUTES, CAMPINGS_ROUTES, USER_ROUTES } from '@app/core/routes';
import { USER_ROLE } from '@utils/constants';
import { LanguageSelectorComponent } from '../language-selector/language-selector.component';
import { LogoComponent } from '@shared/components/logo/logo.component';

@Component({
    selector: 'app-nav-bar',
    templateUrl: './nav-bar.component.html',
    styleUrl: './nav-bar.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
      LogoComponent,
      ButtonComponent,
      AvatarComponent,
      RouterLink,
      RouterLinkActive,
      TranslatePipe,
      LanguageSelectorComponent,
      MatIconModule,
      MatMenuModule,
    ]
})
export class NavBarComponent {
  /** En los paneles ocupa todo el ancho, alineada con el menú lateral. */
  @Input() wide = false;

  protected readonly LOGIN_URL = AUTH_ROUTES.LOGIN.url;
  protected readonly SIGNUP_URL = AUTH_ROUTES.SIGNUP.url;
  protected readonly navItems = NAV_ITEMS;

  protected router = inject(Router);
  protected authService = inject(AuthService);

  get links(): { label: string; url: string }[] {
    const role = this.authService.user?.role;
    // Dentro de los paneles, sus secciones ya están en el menú lateral.
    if (role && role !== USER_ROLE) {
      return this.wide ? [] : [{ label: 'campsite.campsites', url: this.homeUrl }];
    }
    const campsites = { label: 'campsite.campsites', url: '/' + CAMPINGS_ROUTES.CAMPINGS.url };
    if (!role) {
      return [campsites, { label: 'common.addCampsite', url: '/' + AUTH_ROUTES.SIGNUP_MANAGER.url }];
    }
    return this.wide
      ? [campsites]
      : [
          campsites,
          { label: 'user.myBookings', url: '/' + USER_ROUTES.BOOKINGS.url },
          { label: 'campsite.favorites', url: '/' + USER_ROUTES.FAVORITE_CAMPINGS.url },
        ];
  }

  /** La portada es para invitados y usuarios; el resto vuelve a sus campamentos. */
  get homeUrl(): string {
    const role = this.authService.user?.role;
    return !role || role === USER_ROLE ? '/' : `/${role}/campings`;
  }
}
