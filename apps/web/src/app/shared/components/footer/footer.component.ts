import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { NAV_ITEMS } from '@app/core/navigation';
import { AUTH_ROUTES } from '@app/core/routes';
import { LogoComponent } from '@shared/components/logo/logo.component';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LogoComponent, RouterLink, TranslatePipe]
})
export class FooterComponent {
  protected readonly authService = inject(AuthService);
  protected readonly SIGNUP_MANAGER_URL = AUTH_ROUTES.SIGNUP_MANAGER.url;
  protected readonly year = new Date().getFullYear();

  get accountLinks(): { label: string; url: string }[] {
    const role = this.authService.user?.role;
    return role
      ? NAV_ITEMS[role].map(({ label, path }) => ({ label, url: `/${role}/${path}` }))
      : [
          { label: 'auth.login', url: '/' + AUTH_ROUTES.LOGIN.url },
          { label: 'auth.signup', url: '/' + AUTH_ROUTES.SIGNUP.url },
        ];
  }
}
