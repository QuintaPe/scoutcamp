import { Component, inject, ViewEncapsulation, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_ROUTES } from '@app/core/routes';
import { TranslatePipe } from '@ngx-translate/core';
import { LoginFormComponent } from './login-form/login-form.component';
import { SignupFormComponent } from './signup-form/signup-form.component';
import { ForgotPasswordFormComponent } from './forgot-password-form/forgot-password-form.component';
import { RecoveryPasswordFormComponent } from './recovery-password-form/recovery-password-form.component';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.scss',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe, LoginFormComponent, SignupFormComponent, ForgotPasswordFormComponent, RecoveryPasswordFormComponent]
})
export class AuthComponent {
  @Input() token = '';
  @Input() redirectTo = '';
  protected router = inject(Router);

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
    return this.router.url.split('?')[0] === `/${AUTH_ROUTES.FORGOT_PASSWORD.url}`;
  }

  get isRecoveryPassword() {
    const recoveryPasswordRoutePattern = new RegExp(`^/${AUTH_ROUTES.FORGOT_PASSWORD.url}/.*$`);
    return recoveryPasswordRoutePattern.test(this.router.url);
  }
}
