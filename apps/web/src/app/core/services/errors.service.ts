import { Injectable, signal } from '@angular/core';

export interface CustomError {
  name: string;
  statusCode?: number | string;
  message?: string;
  field?: string;
}

const VISIBLE_MS = 5000;

/** Error global que se muestra unos segundos en la parte superior. */
@Injectable({ providedIn: 'root' })
export class ErrorService {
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
}
