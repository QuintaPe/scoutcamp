import { ChangeDetectionStrategy, Component, Input, OnInit, TemplateRef, inject, output, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { CampingService } from '@app/camping/services/camping.service';
import { MANAGER_ROUTES } from '@app/core/routes';
import { ConversationService } from '@app/core/services/conversation.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { PopupService } from '@shared/components/popup/popup.service';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { daysBetweenDates, formatDay, getFullName } from '@utils/functions';
import { GroupBookingCardComponent } from '../group-booking-card/group-booking-card.component';

/** Las anteriores pueden ser muchas: se enseñan de diez en diez. */
const PAST_STEP = 10;

/** Reservas de un campamento, empezando por las que esperan respuesta. */
@Component({
    selector: 'app-camping-bookings',
    templateUrl: './camping-bookings.component.html',
    styleUrl: './camping-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BookingDetailComponent, ButtonComponent, EmptyStateComponent, GroupBookingCardComponent, MatIconModule, SkeletonComponent, TranslatePipe]
})
export class CampingBookingsComponent implements OnInit {
  @Input() id = '';
  readonly pendingChange = output<number>();

  /** null mientras se cargan. */
  protected groups: { title: string; bookings: any[]; shown: number }[] | null = null;
  protected failed = false;
  protected actualBooking: any = null;

  private campingService = inject(CampingService);
  private translate = inject(TranslateService);
  private dialogService = inject(DialogService);
  private popupService = inject(PopupService);
  private conversationService = inject(ConversationService);
  private router = inject(Router);

  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');

  ngOnInit(): void {
    this.load();
  }

  async load() {
    this.failed = false;
    try {
      const { items } = await this.campingService.getCampingBookings(this.id, 0, 0, '', {}, '-entryDate');
      const groupOf = ({ status, exitDate }: any) => (
        ['pending', 'accepted'].includes(status) && daysBetweenDates(new Date(), exitDate) <= 0 ? status : 'past'
      );
      const of = (group: string) => items.filter((booking: any) => groupOf(booking) === group);
      const pending = of('pending').reverse();
      this.pendingChange.emit(pending.length);
      this.groups = [
        // La más cercana, primero.
        { title: 'management.toAnswer', bookings: pending, shown: Infinity },
        { title: 'management.upcoming', bookings: of('accepted').reverse(), shown: Infinity },
        { title: 'management.past', bookings: of('past'), shown: PAST_STEP },
      ].filter(({ bookings }) => bookings.length);
    } catch {
      this.failed = true;
    }
  }

  showMore(group: { shown: number }) {
    group.shown += PAST_STEP;
  }

  showInfo(booking: any) {
    this.actualBooking = booking;
    this.popupService.open(this.translate.instant('campsite.bookingData'), this.popupInfoTemplate()!);
  }

  async changeStatus(booking: any, status: 'accepted' | 'rejected' | 'cancelled') {
    const question = ({ accepted: 'acceptBooking', rejected: 'rejectBooking', cancelled: 'cancelGroupBooking' } as const)[status];
    const lang = this.translate.getCurrentLang() ?? 'es';
    const confirmed = await this.dialogService.open(question, {
      name: getFullName(booking.user?.attributes).trim() || getFullName(booking.manager).trim(),
      entry: formatDay(booking.entryDate, lang),
      exit: formatDay(booking.exitDate, lang),
    });
    if (confirmed && await this.dialogService.withLoading(() => this.campingService.changeBookingStatus(this.id, booking._id, status))) {
      this.load();
    }
  }

  async openChat(booking: any) {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('User', booking.user._id, this.id));
    if (conversation) {
      this.router.navigateByUrl(MANAGER_ROUTES.setCampingConversation(this.id, conversation._id));
    }
  }
}
