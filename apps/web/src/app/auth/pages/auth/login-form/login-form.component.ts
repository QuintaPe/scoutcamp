import { Component, inject, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { EMAIL_PATTERN } from '@utils/patterns';

@Component({
    selector: 'app-login-form',
    templateUrl: './login-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, InputTextComponent, RouterLink, ButtonComponent, TranslatePipe]
})
export class LoginFormComponent {
  @Input() redirectTo = '';

  protected loading = false;
  protected readonly form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.pattern(EMAIL_PATTERN)]),
    password: new FormControl('', [Validators.required]),
  });

  private authService = inject(AuthService);
  private errorService = inject(ErrorService);
  private router = inject(Router);

  async login() {
    if (!this.errorService.validateForm(this.form)) {
      return;
    }
    const { email, password } = this.form.value;
    this.loading = true;
    try {
      await this.authService.login(email, password);
    } catch (error: any) {
      this.loading = false;
      if (error?.name === 'invalid_email') {
        this.form.controls.email.setErrors({ serverError: true });
        this.form.controls.password.setErrors({ serverError: true });
      }
      return;
    }
    this.router.navigateByUrl(this.redirectTo || '/');
  }
}
