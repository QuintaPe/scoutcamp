import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Router, RouterOutlet } from '@angular/router';
import { FooterComponent } from './shared/components/footer/footer.component';
import { NavBarComponent } from './shared/components/nav-bar/nav-bar.component';
import { AuthService } from './auth/services/auth.service';
import { MatIconModule } from '@angular/material/icon';
import { ErrorService } from './core/services/errors.service';
import { ROLES } from '@utils/constants';
import { LANGS, pickLang } from '@utils/language';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
    NavBarComponent,
    FooterComponent,
    RouterOutlet,
    MatIconModule,
    TranslatePipe
]
})
export class AppComponent implements OnInit {
  private translate = inject(TranslateService);
  private authService = inject(AuthService);
  private router = inject(Router);
  protected errorService = inject(ErrorService);

  ngOnInit(): void {
    this.translate.addLangs(LANGS);
    // El idioma elegido se recuerda entre visitas y se refleja en <html lang>.
    this.translate.onLangChange.subscribe(({ lang }) => {
      localStorage.setItem('lang', lang);
      document.documentElement.lang = lang;
    });
    this.translate.use(
      pickLang(localStorage.getItem('lang'), this.authService.user?.lang, this.translate.getBrowserLang())
    );
  }

  /** Las zonas con menú propio (usuario, gestor y administrador) no llevan pie. */
  get showFooter(): boolean {
    return !ROLES.includes(this.router.url.split(/[/?#]/)[1]);
  }

  getMessageError(error: any) {
    const errName = 'errors.' + error.name;
    const translatedString = this.translate.instant(errName, { field: error?.field?.toLowerCase() });
    const formattedString = translatedString.charAt(0).toUpperCase() + translatedString.substr(1)
    if (errName !== translatedString) {
      return formattedString;
    }
    // Sin conexión (TypeError de fetch) o respuesta sin texto: mensaje genérico.
    const hasMessage = error.message && error.name !== 'TypeError';
    return hasMessage ? error.message : this.translate.instant('errors.generic');
  }
}
