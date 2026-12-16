import { ChangeDetectionStrategy, Component, Input, inject, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { BookingStatusComponent } from '@app/camping/components/booking-status/booking-status.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { daysBetweenDates, formatDay, formatNumber } from '@utils/functions';
import environment from 'src/environments/environment';

/** Reserva en la lista de quien la ha hecho. */
@Component({
    selector: 'app-booking-card',
    templateUrl: './booking-card.component.html',
    styleUrl: './booking-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, MatIconModule, BookingStatusComponent, ButtonComponent, SkeletonComponent, TranslatePipe]
})
export class BookingCardComponent {
  /** Obligatoria salvo en la ficha de espera. */
  @Input() booking: any;
  @Input() loading = false;
  readonly view = output<void>();
  readonly chat = output<void>();
  readonly review = output<void>();
  readonly cancel = output<void>();

  protected imageFailed = false;
  private translate = inject(TranslateService);

  get image(): string {
    const image = this.booking.camping?.images?.[0];
    return image ? environment.api.FILES_BASE_URL + image : '';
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

  get canCancel(): boolean {
    return ['pending', 'accepted'].includes(this.booking.status)
      && daysBetweenDates(new Date(), this.booking.entryDate) <= 0;
  }

  /** Se puede valorar durante la semana siguiente a la salida; después, solo ver lo escrito. */
  get canReview(): boolean {
    const days = daysBetweenDates(new Date(), this.booking.exitDate);
    return this.booking.status === 'accepted' && (!!this.booking.relation?.review || (days >= 0 && days <= 7));
  }

  formatDay(date: string): string {
    return formatDay(date, this.translate.getCurrentLang() ?? 'es');
  }
}
