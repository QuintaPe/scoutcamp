import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@auth/services/auth.service';
import { ErrorService } from '@app/core/services/errors.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { EMAIL_PATTERN } from '@utils/patterns';

@Component({
    selector: 'app-forgot-password-form',
    templateUrl: './forgot-password-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, RouterLink, InputTextComponent, ButtonComponent, TranslatePipe]
})
export class ForgotPasswordFormComponent {
  protected loading = false;
  protected readonly form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.pattern(EMAIL_PATTERN)]),
  });

  private translate = inject(TranslateService);
  private authService = inject(AuthService);
  private errorService = inject(ErrorService);
  private dialogService = inject(DialogService);

  async forgotPassword() {
    if (!this.errorService.validateForm(this.form)) {
      return;
    }
    this.loading = true;
    try {
      await this.authService.forgotPassword(this.form.value.email);
      await this.dialogService.open('success', this.translate.instant('auth.recoveryPasswordSended'));
    } catch (error: any) {
      if (error?.name === 'email_not_found') {
        this.form.controls.email.setErrors({ serverError: true });
      }
    }
    this.loading = false;
  }
}
