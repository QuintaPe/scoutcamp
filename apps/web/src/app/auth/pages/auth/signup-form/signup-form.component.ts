import { Component, inject, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { User } from '@models/user';
import { MANAGER_ROUTES } from '@app/core/routes';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { EMAIL_PATTERN, PHONE_PATTERN } from '@utils/patterns';

/** Registro en dos pasos: datos personales y datos de acceso. */
@Component({
    selector: 'app-signup-form',
    templateUrl: './signup-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, InputTextComponent, RouterLink, ButtonComponent, TranslatePipe]
})
export class SignupFormComponent {
  @Input({ required: true }) accountRole!: 'user' | 'manager';
  @Input() redirectTo = '';

  protected step = 1;
  protected loading = false;
  protected readonly attributesForm = new FormGroup({
    firstname: new FormControl('', [Validators.required]),
    lastname: new FormControl('', [Validators.required]),
    birthDate: new FormControl('', [Validators.required]),
    phone: new FormControl('', [Validators.required, Validators.pattern(PHONE_PATTERN)]),
  });
  protected readonly authForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.pattern(EMAIL_PATTERN)]),
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [Validators.required]),
    acceptTerms: new FormControl(false, [(control) => (control.value ? null : { requiredTerms: true })]),
  });

  private authService = inject(AuthService);
  private errorService = inject(ErrorService);
  private translate = inject(TranslateService);
  private router = inject(Router);

  next() {
    if (this.errorService.validateForm(this.attributesForm)) {
      this.step = 2;
    }
  }

  async signup() {
    if (!this.errorService.validateForm(this.authForm)) {
      return;
    }
    const { email, password, confirmPassword } = this.authForm.value;
    const lang = this.translate.getCurrentLang() || 'es';
    const user = new User('', email, password, this.accountRole, lang, this.attributesForm.value as any);

    this.loading = true;
    try {
      await this.authService.signup(user, confirmPassword);
    } catch (error: any) {
      this.loading = false;
      if (error?.name === 'email_already_exists') {
        this.authForm.controls.email.setErrors({ serverError: true });
      } else if (error?.name === 'password_mismatch') {
        this.authForm.controls.confirmPassword.setErrors({ serverError: true });
      }
      return;
    }
    this.router.navigateByUrl(this.accountRole === 'manager' ? MANAGER_ROUTES.CAMPINGS.url : this.redirectTo || '/');
  }
}
