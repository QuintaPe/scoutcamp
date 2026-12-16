import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Estado de una reserva, con su color. */
@Component({
    selector: 'app-booking-status',
    template: `<span [class]="status">{{ 'campsite.' + status | translate }}</span>`,
    styleUrl: './booking-status.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class BookingStatusComponent {
  @Input() status = 'pending';
}
