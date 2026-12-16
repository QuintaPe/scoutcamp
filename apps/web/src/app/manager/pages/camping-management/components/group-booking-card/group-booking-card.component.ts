import { ChangeDetectionStrategy, Component, Input, inject, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { BookingStatusComponent } from '@app/camping/components/booking-status/booking-status.component';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { daysBetweenDates, formatDay, formatNumber, getFullName } from '@utils/functions';

/** Reserva de un grupo, para el gestor del campamento. */
@Component({
    selector: 'app-group-booking-card',
    templateUrl: './group-booking-card.component.html',
    styleUrl: './group-booking-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AvatarComponent, BookingStatusComponent, ButtonComponent, MatIconModule, SkeletonComponent, TranslatePipe]
})
export class GroupBookingCardComponent {
  /** Obligatoria salvo en la ficha de espera. */
  @Input() booking: any;
  @Input() loading = false;
  readonly view = output<void>();
  readonly chat = output<void>();
  readonly statusChange = output<'accepted' | 'rejected' | 'cancelled'>();

  private translate = inject(TranslateService);

  private get lang(): string {
    return this.translate.getCurrentLang() ?? 'es';
  }

  get name(): string {
    return getFullName(this.booking.user?.attributes).trim() || getFullName(this.booking.manager).trim() || '—';
  }

  get avatar(): string {
    const avatar = this.booking.user?.attributes?.avatar;
    return avatar?._id ?? avatar ?? '';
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

  get isPending(): boolean {
    return this.booking.status === 'pending';
  }

  get isOver(): boolean {
    return daysBetweenDates(new Date(), this.booking.exitDate) > 0;
  }

  get canCancel(): boolean {
    return this.booking.status === 'accepted' && daysBetweenDates(new Date(), this.booking.entryDate) <= 0;
  }

  /** Cuánto falta para que lleguen: «dentro de 5 días». */
  get arrival(): string {
    if (this.isOver || !['pending', 'accepted'].includes(this.booking.status)) {
      return '';
    }
    const days = Math.ceil((new Date(this.booking.entryDate).getTime() - Date.now()) / 86400000) || 0;
    if (days < 0) {
      return this.isPending ? '' : this.translate.instant('management.here');
    }
    return new Intl.RelativeTimeFormat(this.lang, { numeric: 'auto' }).format(days, 'day');
  }

  formatDay(date: string): string {
    return formatDay(date, this.lang);
  }
}
