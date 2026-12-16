import { Component, Input, ChangeDetectionStrategy, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
    selector: 'app-button',
    templateUrl: './button.component.html',
    styleUrl: './button.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, SkeletonComponent]
})
export class ButtonComponent {
  @Input() text = '';
  @Input() color: 'primary' | 'secondary' | 'success' | 'danger' = 'primary';
  @Input() type: 'submit' | 'reset' | 'button' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() class = '';
  @Input() icon = '';
  @Input() iconRight = '';
  readonly onClick = output<void>();

  get classes(): string {
    return `button-app button-${this.color} ${this.loading ? 'loading' : ''} ${this.class}`;
  }

  emitEvent() {
    if (!this.loading && !this.disabled) {
      this.onClick.emit();
    }
  }
}
