import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatDialogClose } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { daysBetweenDates, formatDate, formatNumber, getFullName } from '@utils/functions';
import { BookingStatusComponent } from '../booking-status/booking-status.component';

/** Datos de una reserva, para la ventana de «Ver reserva». */
@Component({
    selector: 'app-booking-detail',
    templateUrl: './booking-detail.component.html',
    styleUrl: './booking-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, MatDialogClose, AvatarComponent, BookingStatusComponent, TranslatePipe]
})
export class BookingDetailComponent {
  @Input({ required: true }) booking: any;
  /** Enseña quién ha hecho la reserva (gestores y administradores). */
  @Input() showUser = false;

  protected readonly formatDate = formatDate;
  protected readonly getFullName = getFullName;

  get nights(): number {
    return daysBetweenDates(this.booking.exitDate, this.booking.entryDate);
  }

  get price(): string {
    return formatNumber(this.booking.totalCost, { currency: ' €' });
  }

  get units(): string {
    return (this.booking.units ?? []).map((unit: any) => unit?.name).filter(Boolean).join(', ');
  }
}
