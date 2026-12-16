import { Component, ChangeDetectionStrategy, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatDialogClose } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { daysBetweenDates, formatDay, formatNumber, getFullName } from '@utils/functions';
import { contactOf, hoursOf } from '@app/core/camping-facts';
import environment from 'src/environments/environment';
import { BookingStatusComponent } from '../booking-status/booking-status.component';

/** Datos de una reserva, para la ventana de «Ver reserva». */
@Component({
    selector: 'app-booking-detail',
    templateUrl: './booking-detail.component.html',
    styleUrl: './booking-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, MatIconModule, MatDialogClose, AvatarComponent, BookingStatusComponent, TranslatePipe]
})
export class BookingDetailComponent {
  @Input({ required: true }) booking: any;
  /** Enseña quién ha hecho la reserva (gestores y administradores). */
  @Input() showUser = false;

  protected readonly hoursOf = hoursOf;
  protected readonly contactOf = contactOf;
  protected imageFailed = false;
  private translate = inject(TranslateService);
  protected readonly getFullName = getFullName;

  get image(): string {
    const image = this.booking.camping?.images?.[0];
    return image ? environment.api.FILES_BASE_URL + image : '';
  }

  formatDay(date: string): string {
    return formatDay(date, this.translate.getCurrentLang() ?? 'es');
  }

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
