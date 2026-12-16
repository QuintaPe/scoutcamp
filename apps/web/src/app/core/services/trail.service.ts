import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PAGES, Page } from '../pages';

export interface Step {
  /** Con sus parámetros: al volver se conservan la búsqueda o la pestaña. */
  url: string;
  /** Clave de traducción, mientras no se sepa el nombre. */
  key: string;
  name?: string;
}

const pathOf = (url: string) => url.split(/[?#]/)[0];

/** Página de una dirección, con los valores de sus parámetros. */
const findPage = (url: string): { page: Page; params: Record<string, string> } | null => {
  const parts = pathOf(url).split('/');
  for (const [pattern, page] of Object.entries(PAGES)) {
    const names = pattern.split('/');
    if (names.length === parts.length && names.every((name, i) => name.startsWith(':') || name === parts[i])) {
      const params = names.flatMap((name, i) => (name.startsWith(':') ? [[name, parts[i]]] : []));
      return { page, params: Object.fromEntries(params) };
    }
  }
  return null;
};

/** El camino habitual hasta una página, para cuando se entra directamente en ella. */
const defaultTrail = (url: string): Step[] => {
  const found = findPage(url);
  if (!found) {
    return [];
  }
  const { page, params } = found;
  const parent = page.parent?.replace(/:\w+/g, (name) => params[name]);
  return [...(parent ? defaultTrail(parent) : []), { url, key: page.name }];
};

/**
 * Por dónde se ha llegado a la página actual, que es el último paso. Se guarda en cada
 * entrada del historial, así que vale también al recargar y con el botón de atrás.
 */
@Injectable({ providedIn: 'root' })
export class TrailService {
  readonly steps = signal<Step[]>([]);
  /** Si la página actual forma parte del recorrido (los términos, por ejemplo, no). */
  readonly isStep = signal(false);
  private router = inject(Router);

  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.isStep.set(!!findPage(event.urlAfterRedirects));
        this.save(history.state?.trail ?? this.next(event.urlAfterRedirects));
      }
    });
  }

  /** Pone nombre a una página del recorrido, sea la actual o una anterior. */
  setName(path: string, name: string) {
    if (this.steps().some((step) => pathOf(step.url) === path && step.name !== name)) {
      this.save(this.steps().map((step) => (pathOf(step.url) === path ? { ...step, name } : step)));
    }
  }

  /** Vuelve a la página desde la que se ha llegado. */
  back() {
    return this.router.navigateByUrl(this.steps().at(-2)?.url ?? '/');
  }

  private next(url: string): Step[] {
    const steps = this.steps();
    const found = findPage(url);
    if (!found) {
      // Acceder para seguir con algo no corta el recorrido; entrar sin más, sí.
      return url.startsWith('/auth') && !url.includes('redirectTo') ? [] : steps;
    }
    // Las secciones empiezan de nuevo.
    if (!found.page.parent || !steps.length) {
      return defaultTrail(url);
    }
    // Si ya se había pasado por aquí, se vuelve a ese punto.
    const index = steps.findIndex((step) => pathOf(step.url) === pathOf(url));
    return index < 0
      ? [...steps, { url, key: found.page.name }]
      : [...steps.slice(0, index), { ...steps[index], url }];
  }

  private save(steps: Step[]) {
    this.steps.set(steps);
    history.replaceState({ ...history.state, trail: steps }, '');
  }
}
