import { Component, inject, Input, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { AUTH_ROUTES } from '@app/core/routes';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';

/** Contraseña nueva, desde el enlace que llega por correo. */
@Component({
    selector: 'app-recovery-password-form',
    templateUrl: './recovery-password-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, RouterLink, InputTextComponent, ButtonComponent, TranslatePipe]
})
export class RecoveryPasswordFormComponent {
  @Input() token = '';

  protected loading = false;
  protected readonly form = new FormGroup({
    password: new FormControl('', [Validators.required]),
    confirmPassword: new FormControl('', [Validators.required]),
  });

  private translate = inject(TranslateService);
  private authService = inject(AuthService);
  private errorService = inject(ErrorService);
  private dialogService = inject(DialogService);
  private router = inject(Router);

  async recoveryPassword() {
    if (!this.errorService.validateForm(this.form)) {
      return;
    }
    const { password, confirmPassword } = this.form.value;
    this.loading = true;
    try {
      await this.authService.recoveryPassword(this.token, password, confirmPassword);
      await this.dialogService.open('success', this.translate.instant('auth.recoveryPasswordSuccessfully'));
      this.router.navigateByUrl(AUTH_ROUTES.LOGIN.url);
    } catch (error: any) {
      if (error?.name === 'password_mismatch') {
        this.form.controls.confirmPassword.setErrors({ serverError: true });
      }
    }
    this.loading = false;
  }
}
