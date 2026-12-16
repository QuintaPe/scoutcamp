import { Component, OnInit, inject, TemplateRef, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@app/auth/services/auth.service';
import { CampingService } from '@app/camping/services/camping.service';
import { CAMPINGS_ROUTES, USER_ROUTES } from '@app/core/routes';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { PopupService } from '@app/shared/components/popup/popup.service';
import { UserService } from '@app/user/services/user.service';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { daysBetweenDates, formatDay } from '@utils/functions';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { MatIconModule } from '@angular/material/icon';
import { BookingCardComponent } from './booking-card/booking-card.component';
import { BookingReviewComponent } from './booking-review/booking-review.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';

@Component({
    selector: 'app-user-bookings',
    templateUrl: './user-bookings.component.html',
    styleUrl: './user-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [EmptyStateComponent, BookingDetailComponent, BookingCardComponent, MatIconModule, PanelComponent, SkeletonComponent, BookingReviewComponent, ButtonComponent, TranslatePipe]
})

export class UserBookingsComponent implements OnInit {
  /** Próximas y anteriores; null mientras se cargan. */
  protected groups: { title: string; bookings: any[] }[] | null = null;
  protected failed = false;
  protected translate = inject(TranslateService);
  protected userService = inject(UserService);
  protected authService = inject(AuthService);
  private popupService = inject(PopupService);
  private dialogService = inject(DialogService);
  protected campingService = inject(CampingService);
  private conversationService = inject(ConversationService);
  private router = inject(Router);

  protected actualBooking: any = null;

  protected popupRef: any;

  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');
  readonly popupRatingTemplate = viewChild<TemplateRef<any>>('popupRatingTemplate');

  ngOnInit(): void {
    this.load();
  }

  async load() {
    this.failed = false;
    try {
      const { items } = await this.userService.getUserBooking(this.authService.user._id, {
        page: 0, size: 0, sort: '-entryDate',
      });
      // Próximas: las que siguen en pie y aún no han terminado, la más cercana primero.
      const isUpcoming = ({ status, exitDate }: any) =>
        ['pending', 'accepted'].includes(status) && daysBetweenDates(new Date(), exitDate) <= 0;
      this.groups = [
        { title: 'user.upcomingBookings', bookings: items.filter(isUpcoming).reverse() },
        { title: 'user.pastBookings', bookings: items.filter((booking: any) => !isUpcoming(booking)) },
      ].filter(({ bookings }) => bookings.length);
    } catch {
      this.failed = true;
    }
  }

  showBookInfo = (row: any) => {
    this.actualBooking = row;
    this.popupService.open(
      this.translate.instant('campsite.bookingData'),
      this.popupInfoTemplate(),
    );
  }

  cancelBooking = async (row: any) => {
    const confirmed = await this.dialogService.open('cancelBooking', {
      name: row.camping.name,
      entry: formatDay(row.entryDate, this.translate.getCurrentLang()),
      exit: formatDay(row.exitDate, this.translate.getCurrentLang()),
    });
    if (confirmed
      && await this.dialogService.withLoading(() => this.campingService.changeBookingStatus(row.camping._id, row._id, 'cancelled'))) {
      this.load();
    }
  }

  ratingCamping = (row: any) => {
    this.actualBooking = row;
    this.popupRef = this.popupService.open(
      this.translate.instant(row?.relation?.review ? 'campsite.yourReview' : 'campsite.addReview'),
      this.popupRatingTemplate(),
      { form: !row.relation?.review },
    );
  }

  onReviewSent() {
    this.popupRef.close();
    this.load();
  }

  explore() {
    this.router.navigateByUrl(CAMPINGS_ROUTES.CAMPINGS.url);
  }

  openChat = async (row: any) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('Camping', row.camping._id));
    if (conversation) {
      this.router.navigateByUrl(USER_ROUTES.setConversation(conversation._id));
    }
  }
}

