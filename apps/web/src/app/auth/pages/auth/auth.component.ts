import { Component, inject, ViewEncapsulation, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { ErrorService } from '@app/core/services/errors.service';
import { AUTH_ROUTES } from '@app/core/routes';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { LoginFormComponent } from './login-form/login-form.component';
import { SignupUserComponent } from './signup-user/signup-user.component';
import { SignupManagerComponent } from './signup-manager/signup-manager.component';
import { ForgotPasswordFormComponent } from './forgot-password-form/forgot-password-form.component';
import { RecoveryPasswordFormComponent } from './recovery-password-form/recovery-password-form.component';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, LoginFormComponent, SignupUserComponent, SignupManagerComponent, ForgotPasswordFormComponent, RecoveryPasswordFormComponent]
})
export class AuthComponent {
  @Input() token = '';
  @Input() redirectTo = '';
  protected router = inject(Router);
  protected errorService = inject(ErrorService);

  get isLogin() {
    return this.router.url.startsWith(`/${AUTH_ROUTES.LOGIN.url}`);
  }

  get isUserSignup() {
    return this.router.url.startsWith(`/${AUTH_ROUTES.SIGNUP.url}`);
  }

  get isManagerSignup() {
    return this.router.url.startsWith(`/${AUTH_ROUTES.SIGNUP_MANAGER.url}`);
  }

  get isForgotPassword() {
    return this.router.url === `/${AUTH_ROUTES.FORGOT_PASSWORD.url}`;
  }

  get isRecoveryPassword() {
    const recoveryPasswordRoutePattern = new RegExp(`^/${AUTH_ROUTES.FORGOT_PASSWORD.url}/.*$`);
    return recoveryPasswordRoutePattern.test(this.router.url);
  }
}
