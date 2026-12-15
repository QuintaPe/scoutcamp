import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { User } from '@models/user';
import { fetch } from '@utils/api';
import { decodeToken, isTokenExpired } from '@utils/jwt';
import { ErrorService } from '@app/core/services/errors.service';

@Injectable({
  providedIn: "root",
})
export class AuthService {
  public user: User | null = null;
  public loading: boolean = true;

  public translate = inject(TranslateService);
  public router = inject(Router);
  public errorService = inject(ErrorService);

  /** Ejecuta una petición y, si falla, muestra el error antes de relanzarlo. */
  private async withError<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (error: any) {
      this.errorService.setError(error);
      throw error;
    }
  }

  async signup(user: User, confirmPassword: string): Promise<void> {
    await this.withError(() => fetch('POST', 'signup', { ...user, confirmPassword }));
    await this.login(user.email, user.password);
  }

  async login(email: string, password: string): Promise<void> {
    const response = await this.withError(() => fetch('POST', 'login', { email, password }));
    localStorage.setItem('token', response.token);
    localStorage.setItem('lang', response.user.lang);
    this.user = response.user;
    this.translate.use(response.user.lang);
  }

  forgotPassword(email: string): Promise<void> {
    return this.withError(() => fetch('POST', 'recovery-password', { email }));
  }

  recoveryPassword(token: string, newPassword: string, confirmPassword: string): Promise<void> {
    return this.withError(() => fetch('POST', `recovery-password/${token}`, { newPassword, confirmPassword }));
  }

  //Cerrar Sesión
  logout(): void {
    this.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('lang');
    this.translate.use(this.translate.getBrowserLang() || 'es');
    this.router.navigateByUrl('auth/login');
  }

  async setLoggedUser() {
    this.loading = true;
    const token = localStorage.getItem('token');
    const userId = token ? decodeToken(token)?.user?._id : null;
    try {
      this.user = userId ? await fetch('GET', `users/${userId}`) : null;
    } catch {
      this.user = null;
    } finally {
      this.loading = false;
    }
  }

  get userToken(): string | null {
    const token = localStorage.getItem('token');
    if (!token || isTokenExpired(token)) {
      return null;
    }

    return token;
  }

  get isUserAuth(): boolean {
    return !!this.user || !!this.userToken;
  }
}
