import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { AUTH_ROUTES } from '@app/core/routes';

@Component({
    selector: 'app-footer',
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, TranslatePipe]
})
export class FooterComponent {
  protected readonly authService = inject(AuthService);
  protected readonly SIGNUP_MANAGER_URL = AUTH_ROUTES.SIGNUP_MANAGER.url;
  protected readonly year = new Date().getFullYear();
}
