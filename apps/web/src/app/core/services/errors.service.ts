import { Injectable, inject, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';

export interface CustomError {
  name: string;
  statusCode?: number | string;
  message?: string;
  field?: string;
}

const VISIBLE_MS = 5000;

/** Nombre visible de cada campo en los avisos. */
const FIELD_LABELS: Record<string, string> = {
  email: 'auth.email',
  password: 'auth.password',
  confirmPassword: 'auth.confirmPassword',
  firstname: 'user.firstname',
  lastname: 'user.lastname',
  birthDate: 'user.birthDate',
  phone: 'user.phone',
};

/** Error global que se muestra unos segundos en la parte superior. */
@Injectable({ providedIn: 'root' })
export class ErrorService {
  private translate = inject(TranslateService);
  private readonly error = signal<CustomError | null>(null);
  private timeoutRef?: ReturnType<typeof setTimeout>;

  readonly getError = this.error.asReadonly();

  setError(error: CustomError | null) {
    clearTimeout(this.timeoutRef);
    this.error.set(error);
    if (error) {
      this.timeoutRef = setTimeout(() => this.error.set(null), VISIBLE_MS);
    }
  }

  clearError() {
    this.setError(null);
  }

  /** Marca los campos con fallos y avisa del primero. Devuelve si el formulario es válido. */
  validateForm(form: FormGroup): boolean {
    for (const control of Object.values(form.controls)) {
      control.updateValueAndValidity(); // quita los errores que puso el servidor
      control.markAsTouched();
    }
    const invalid = Object.entries(form.controls).find(([, control]) => control.invalid);
    if (invalid) {
      const [field, control] = invalid;
      this.setError({
        name: Object.keys(control.errors)[0],
        field: FIELD_LABELS[field] ? this.translate.instant(FIELD_LABELS[field]) : field,
      });
    } else {
      this.clearError();
    }
    return !invalid;
  }
}
