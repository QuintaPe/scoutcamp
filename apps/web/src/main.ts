import { inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withNavigationErrorHandler, withPreloading, withViewTransitions } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { AppComponent } from './app/app.component';
import { APP_ROUTES } from './app/app.routes';
import { RolePreloading, skipSamePage } from './app/core/navigation-transitions';
import { TrailService } from './app/core/services/trail.service';
import { reloadIfStale } from './app/core/stale-version';
import { AuthService } from './app/auth/services/auth.service';

bootstrapApplication(AppComponent, {
  providers: [
    // Desde Angular 21 la detección de cambios por defecto no usa zone.js.
    // La app actualiza el estado tras las peticiones a la API (fetch), así que la necesita.
    provideZoneChangeDetection(),
    // Apunta el recorrido desde la primera página.
    provideAppInitializer(() => { inject(TrailService); }),
    // Si hay sesión guardada, carga el usuario antes de pintar la app.
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      return auth.isUserAuth ? auth.setLoggedUser() : undefined;
    }),
    provideTranslateService({
      loader: provideTranslateHttpLoader({ prefix: './i18n/', suffix: '.json' }),
      fallbackLang: 'en',
    }),
    // Solo lo usa el cargador de traducciones; la API va por fetch (utils/api).
    provideHttpClient(),
    provideRouter(
      APP_ROUTES,
      withComponentInputBinding(),
      withNavigationErrorHandler(reloadIfStale),
      withViewTransitions({ skipInitialTransition: true, onViewTransitionCreated: skipSamePage }),
      // Cada página empieza arriba; al volver atrás, donde se dejó.
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      withPreloading(RolePreloading),
    ),
  ],
}).catch((err) => console.error(err));
