import { Component, Input, ChangeDetectionStrategy, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-input-stars',
    templateUrl: './input-stars.component.html',
    styleUrl: './input-stars.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule]
})
export class InputStarsComponent {
  @Input() disabled = false;
  /** De 1 a 5; 0 si aún no se ha elegido. */
  @Input() value: number = 0;
  @Input() size: number = 30;
  readonly valueChange = output<any>();

  stars: boolean[] = Array(5).fill(true);

  /** Estrella bajo el ratón, para ver la nota antes de ponerla. */
  protected hovered = 0;

  get shown(): number {
    return this.hovered || this.value;
  }
}
