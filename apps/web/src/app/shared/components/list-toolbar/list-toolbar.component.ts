import { ChangeDetectionStrategy, Component, Input, OnDestroy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

export interface FilterOption {
  /** Vacío, sin filtrar. */
  value: string;
  /** Clave de traducción. */
  name: string;
}

/**
 * Buscador y filtros de un listado. Lo elegido va en la dirección (?q= y ?filter=),
 * para encontrarlo igual al volver.
 */
@Component({
    selector: 'app-list-toolbar',
    templateUrl: './list-toolbar.component.html',
    styleUrl: './list-toolbar.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, TranslatePipe]
})
export class ListToolbarComponent implements OnDestroy {
  @Input() placeholder = '';
  @Input() search?: string = '';
  @Input() filter?: string = '';
  @Input() options: FilterOption[] = [];

  private router = inject(Router);
  private timer?: ReturnType<typeof setTimeout>;

  /** Espera a que se deje de escribir. */
  onType(text: string) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.update({ q: text.trim() || null }), 300);
  }

  clear(input: HTMLInputElement) {
    clearTimeout(this.timer);
    input.value = '';
    input.focus();
    this.update({ q: null });
  }

  setFilter(value: string) {
    this.update({ filter: value || null });
  }

  ngOnDestroy() {
    clearTimeout(this.timer);
  }

  private update(queryParams: Record<string, string | null>) {
    this.router.navigate([], { queryParams, queryParamsHandling: 'merge', replaceUrl: true });
  }
}
