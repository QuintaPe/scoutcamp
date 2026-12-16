import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { nextInputId } from '../input-id';

/** Cantidad pequeña: se cambia con los botones o escribiéndola. */
@Component({
    selector: 'app-input-stepper',
    template: `
      <label [for]="inputId">
        @if (icon) {
          <mat-icon aria-hidden="true">{{ icon }}</mat-icon>
        }
        {{ text }}
      </label>
      <div class="stepper" [class.invalid]="control.touched && control.invalid">
        <button type="button" [disabled]="amount <= 0" [attr.aria-label]="('campsite.removeOne' | translate) + ': ' + text" (click)="add(-1)">
          <mat-icon>remove</mat-icon>
        </button>
        <input type="number" min="0" inputmode="numeric" [id]="inputId" [formControl]="control" />
        <button type="button" [attr.aria-label]="('campsite.addOne' | translate) + ': ' + text" (click)="add(1)">
          <mat-icon>add</mat-icon>
        </button>
      </div>
    `,
    styleUrl: './input-stepper.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, ReactiveFormsModule, TranslatePipe]
})
export class InputStepperComponent {
  @Input({ required: true }) control!: FormControl;
  @Input() text = '';
  @Input() icon = '';
  protected readonly inputId = nextInputId();

  get amount(): number {
    return Number(this.control.value) || 0;
  }

  add(step: number) {
    this.control.setValue(Math.max(0, this.amount + step));
    this.control.markAsDirty();
  }
}
