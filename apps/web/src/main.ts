import { enableProdMode, APP_INITIALIZER, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { withInterceptorsFromDi, provideHttpClient, withXhr } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import environment from './environments/environment';

// Modules
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { provideTranslateService } from '@ngx-translate/core';
import { JwtModule } from '@auth0/angular-jwt';

// App
import { AppComponent } from './app/app.component';
import { APP_ROUTES } from './app/app.routes';
import { AuthService } from './app/auth/services/auth.service';
import { provideRouter, withComponentInputBinding } from '@angular/router';


if (environment.production) {
  enableProdMode();
}

const initApp = (authService: AuthService) => {
  return () => authService.isUserAuth
    ? authService.setLoggedUser()
    : Promise.resolve();
}

bootstrapApplication(AppComponent, {
  providers: [
    // Desde Angular 21 la detección de cambios por defecto no usa zone.js.
    // La app actualiza el estado tras promesas de axios, así que la necesita.
    provideZoneChangeDetection(),
    importProvidersFrom(
      JwtModule.forRoot({
        config: {
          tokenGetter: () => localStorage.getItem('access_token'),
          allowedDomains: ['localhost:4200'],
          disallowedRoutes: [''],
        },
      }),

    ),
    {
      provide: APP_INITIALIZER,
      useFactory: initApp,
      multi: true,
      deps: [AuthService],
    },
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: './i18n/', suffix: '.json' }),
      fallbackLang: 'en',
    }),
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    provideRouter(APP_ROUTES, withComponentInputBinding()),
  ],
}).catch((err) => console.error(err));
