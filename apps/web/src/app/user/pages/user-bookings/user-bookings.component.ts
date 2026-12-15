import { Component, OnInit, inject, TemplateRef, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AuthService } from '@app/auth/services/auth.service';
import { CampingService } from '@app/camping/services/camping.service';
import { CAMPINGS_ROUTES, USER_ROUTES } from '@app/core/routes';
import { ErrorService } from '@app/core/services/errors.service';
import { ConversationService } from '@app/core/services/conversation.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { UserService } from '@app/user/services/user.service';
import { bookingColumns, campingMedia } from '@app/camping/components/booking-columns';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { daysBetweenDates } from '@utils/functions';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { InputStarsComponent } from '../../../shared/components/inputs/input-stars/input-stars.component';
import { InputTextAreaComponent } from '../../../shared/components/inputs/input-text-area/input-text-area.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
    selector: 'app-user-bookings',
    templateUrl: './user-bookings.component.html',
    styleUrl: './user-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BookingDetailComponent, PanelComponent, TableComponent, InputStarsComponent, InputTextAreaComponent, ButtonComponent, TranslatePipe]
})

export class UserBookingsComponent implements OnInit {
  protected columns:any = []
  protected translate = inject(TranslateService);
  protected userService = inject(UserService);
  protected authService = inject(AuthService);
  protected dialog = inject(MatDialog);
  private dialogService = inject(DialogService);
  protected campingService = inject(CampingService);
  private conversationService = inject(ConversationService);
  private router = inject(Router);
  private errorService = inject(ErrorService);

  protected actualBooking: any = null;

  protected rating = 0;
  protected review = '';
  protected popupRef: any;
  protected loading = false;
  protected tableFlagRefresh: number = 0;

  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');
  readonly popupRatingTemplate = viewChild<TemplateRef<any>>('popupRatingTemplate');

  setColumns = () => {
    this.columns = [
      {
        type: 'media',
        name: this.translate.instant('campsite.campsite'),
        media: ({ camping }: any) => campingMedia(camping),
      },
      ...bookingColumns(this.translate),
      {
        type: 'menu',
        width: 40,
        buttons: [
          {
            icon: 'remove_red_eye',
            text: this.translate.instant('common.view'),
            onClick: this.showBookInfo,
          },
          {
            icon: 'cancel',
            text: this.translate.instant('campsite.cancelBooking'),
            onClick: this.cancelBooking,
            hidden: (row: any) => !['pending', 'accepted'].includes(row.status) || daysBetweenDates(new Date(), row.entryDate) > 0
          },
          {
            icon: 'star_outline',
            text: (row: any) => this.translate.instant(row?.relation?.review ? 'campsite.yourReview' : 'campsite.addReview'),
            onClick: this.ratingCamping,
            hidden: (row: any) => row.status !== 'accepted' || (!row.relation?.review && (daysBetweenDates(new Date(), row.exitDate) > 7 || daysBetweenDates(new Date(), row.exitDate) < 0) )
          },
          {
            icon: 'chat_bubble_outline',
            text: this.translate.instant('internalMail.internalMail'),
            onClick: (_:any, row:any) => this.openChat(row),
          },
        ],
      },
    ];
  }

  ngOnInit(): void {
    this.setColumns();
    this.translate.onLangChange.subscribe(() => this.setColumns());
  }

  getUserBookings = async (
    page: number,
    size: number,
    search: string,
    filters: any,
    sort: string
  ) => {
    return this.userService.getUserBooking(this.authService.user._id, {
      page, size, search, filters, sort: sort || '-entryDate',
    })

  };

  showBookInfo = (id: string, row: any) => {
    this.actualBooking = row;
    this.dialog.open(PopupComponent, {
      data: {
        headerText: this.translate.instant('campsite.viewBooking'),
        template: this.popupInfoTemplate(),
      },
      width: '80vw',
    });
  }

  cancelBooking = async (id: string, row: any) => {
    const confirmed = await this.dialogService.open('confirmDanger', this.translate.instant('campsite.confirmCancelBooking'));
    if (confirmed
      && await this.dialogService.withLoading(() => this.campingService.changeBookingStatus(row.camping._id, id, 'cancelled'))) {
      this.tableFlagRefresh += 1;
    }
  }

  ratingCamping = (id: string, row: any) => {
    this.actualBooking = row;
    this.rating = row.relation?.review?.rating || 1;
    this.review = row.relation?.review?.review || '';
    this.popupRef = this.dialog.open(PopupComponent, {
      data: {
        headerText: this.translate.instant(row?.relation?.review ? 'campsite.yourReview' : 'campsite.addReview'),
        template: this.popupRatingTemplate(),
      },
      width: '80vw',
    });
  }

  async sendReview() {
    this.loading = true;
    try {
      await this.campingService.createCampingRelation(this.actualBooking.camping._id, {
        review: { rating: this.rating, review: this.review }
      });
      this.popupRef.close();
      this.tableFlagRefresh += 1;
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.loading = false;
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

