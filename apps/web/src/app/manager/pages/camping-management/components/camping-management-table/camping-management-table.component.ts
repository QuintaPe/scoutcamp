import { Component, Input, OnInit, TemplateRef, inject, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { bookingColumns } from '@app/camping/components/booking-columns';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { TranslateService } from '@ngx-translate/core';
import { daysBetweenDates, getFullName } from '@utils/functions';
import { CampingService } from '@app/camping/services/camping.service';
import { DialogService } from '@app/shared/components/dialog/dialog.service';
import { PopupService } from '@app/shared/components/popup/popup.service';
import { User } from '@app/core/models/user';
import { ConversationService } from '@app/core/services/conversation.service';
import { Router } from '@angular/router';
import { MANAGER_ROUTES } from '@app/core/routes';
import { TableComponent } from '../../../../../shared/components/table/table.component';

@Component({
    selector: 'app-camping-management-table',
    templateUrl: './camping-management-table.component.html',
    styleUrl: './camping-management-table.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BookingDetailComponent, TableComponent]
})
export class CampingManagementTableComponent implements OnInit {
  @Input() id: string = '';
  tableFlagRefresh: number = 0;

  private campingService = inject(CampingService);
  private translate = inject(TranslateService);
  private dialogService = inject(DialogService);
  private popupService = inject(PopupService);
  private conversationService = inject(ConversationService);
  private router = inject(Router);

  protected actualBooking: any = null;
  protected columns:any;


  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');

  setColumns = () => {
    this.columns = [
      {
        field: 'user',
        type: 'avatar',
        width: 35,
        fieldName: (row: any) => getFullName(row.user?.attributes),
        preRender: (user: User) => user?.attributes?.avatar?._id,
      },
      {
        field: 'user',
        name: this.translate.instant('user.roles.user'),
        preRender: (user: User) => getFullName(user?.attributes),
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
            icon: 'check_circle',
            text: this.translate.instant('campsite.acceptBooking'),
            onClick: (id: string) => this.changeBookingStatus(id, 'accepted'),
            hidden: (row: any) => row.status !== 'pending',
          },
          {
            icon: 'cancel',
            text: this.translate.instant('campsite.rejectBooking'),
            onClick: (id: string) => this.changeBookingStatus(id, 'rejected'),
            hidden: (row: any) => row.status !== 'pending',
          },
          {
            icon: 'cancel',
            text: this.translate.instant('campsite.cancelBooking'),
            onClick: (id: string) => this.changeBookingStatus(id, 'cancelled'),
            hidden: (row: any) => row.status !== 'accepted' || daysBetweenDates(new Date(), row.entryDate) > 0,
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

  fetchCampingBookings = async (page: number, size: number, search: string, filters: any, sort: string) => {
    return this.campingService.getCampingBookings(this.id, page, size, search, filters, sort || '-entryDate')
  }

  showBookInfo = (id: string, row: any) => {
    this.actualBooking = row;
    const title = this.translate.instant('campsite.viewBooking')
    this.popupService.open(title, this.popupInfoTemplate());
  }

  changeBookingStatus = async (id: string, status: string) => {
    let type = '';
    let message = '';

    switch (status) {
      case 'accepted':
        type = 'confirm',
        message = 'campsite.confirmAcceptBooking'
        break;
      case 'rejected':
        type = 'confirmDanger',
        message = 'campsite.confirmRejectBooking'
        break;
      case 'cancelled':
        type = 'confirmDanger',
        message = 'campsite.confirmCancelBooking'
        break;
    }
    const confirmed = await this.dialogService.open(type, this.translate.instant(message));
    if (confirmed) {
      if (await this.dialogService.withLoading(() => this.campingService.changeBookingStatus(this.id, id, status))) {
        this.tableFlagRefresh += 1;
      }
    }
  }

  openChat = async (row: any) => {
    const conversation = await this.dialogService.withLoading(() => this.conversationService.createConversation('User', row.user._id, this.id));
    if (conversation) {
      this.router.navigateByUrl(MANAGER_ROUTES.setConversation(conversation._id));
    }
  }
}
