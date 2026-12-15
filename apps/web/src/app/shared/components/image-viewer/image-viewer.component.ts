import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Visor de fotos: imagen principal con flechas, miniaturas a la izquierda
 * (debajo en móvil) y puntos de posición. Sustituye a ng-gallery.
 */
@Component({
  selector: 'app-image-viewer',
  templateUrl: './image-viewer.component.html',
  styleUrls: ['./image-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  host: {
    tabindex: '0',
    '(keydown.arrowleft)': 'prev()',
    '(keydown.arrowright)': 'next()',
  },
})
export class ImageViewerComponent {
  readonly images = input.required<string[]>();

  protected readonly index = signal(0);
  protected readonly current = computed(() => this.images()[this.index()]);
  protected readonly failed = signal(new Set<number>());

  prev(): void {
    const total = this.images().length;
    if (total) this.index.update((i) => (i - 1 + total) % total);
  }

  next(): void {
    const total = this.images().length;
    if (total) this.index.update((i) => (i + 1) % total);
  }

  select(i: number): void {
    this.index.set(i);
  }

  markFailed(i: number): void {
    this.failed.update((set) => new Set(set).add(i));
  }
}
