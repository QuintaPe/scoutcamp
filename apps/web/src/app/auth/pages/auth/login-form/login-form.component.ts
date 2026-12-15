import { Component, OnInit, inject, Input, ChangeDetectionStrategy } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '@auth/services/auth.service';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { ErrorService } from '@app/core/services/errors.service';
import { Router, RouterLink } from '@angular/router';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
    selector: 'app-login-form',
    templateUrl: './login-form.component.html',
    styleUrls: ['./login-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule, InputTextComponent, RouterLink, ButtonComponent, TranslatePipe]
})
export class LoginFormComponent implements OnInit {
  @Input() redirectTo = '';

  public loginForm: UntypedFormGroup;
  protected loading = false;

  private translate = inject(TranslateService);
  protected authService = inject(AuthService);
  protected errorService = inject(ErrorService);
  protected router = inject(Router);

  ngOnInit(): void {
    this.loginForm = new UntypedFormGroup({
      email: new UntypedFormControl('', [Validators.required, Validators.pattern(/^[\w-\.+]+@([\w-]+\.)+[\w-]{2,4}$/)]),
      password: new UntypedFormControl('', [Validators.required]),
    });
  }

  //Login
  public login = async () => {
    Object.values(this.loginForm.controls).forEach(control => {
      control.setErrors(null);
      control.updateValueAndValidity();
      control.markAsTouched();
    });

    var user = this.loginForm.value;
    if (this.loginForm.valid) {
      this.loading = true;
      try {
        await this.authService.login(user.email, user.password);
        this.router.navigateByUrl(this.redirectTo);
      } catch {
        this.loginForm.get('email').setErrors({ serverError: true });
        this.loginForm.get('password').setErrors({ serverError: true });
      }
      this.loading = false;
    } else {
      const controls = this.loginForm.controls;
      for (const name in controls) {
        if (controls[name].invalid) {
          const err = { field: name, error: Object.keys(controls[name].errors)[0]};
          this.errorService.setError({ name: err.error, field: this.translate.instant('auth.' + err.field) });
        }
      }
    }
  }
}
