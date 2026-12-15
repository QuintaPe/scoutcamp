import { Component, Input, OnInit, ChangeDetectionStrategy, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

import { SkeletonComponent } from '../skeleton/skeleton.component';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-button',
    templateUrl: './button.component.html',
    styleUrl: './button.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, SkeletonComponent, FormsModule]
})
export class ButtonComponent implements OnInit {
  @Input() text = '';
  @Input() color: 'primary' | 'secondary' | 'success' | 'danger' = 'primary';
  @Input() type: 'submit' | 'reset' | 'button' = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() class = '';
  @Input() icon = '';
  @Input() iconRight = '';
  @Input() number: number | null = null;
  readonly onClick = output<number>();

  inputNumber = 0;

  get classes(): string {
    return `button-app button-${this.color} ${this.loading ? 'loading' : ''} ${this.class}`;
  }

  ngOnInit(): void {
    this.inputNumber = this.number ?? 0;
  }

  emitEvent() {
    if (!this.loading && !this.disabled) {
      this.onClick.emit(this.inputNumber);
    }
  }
}
