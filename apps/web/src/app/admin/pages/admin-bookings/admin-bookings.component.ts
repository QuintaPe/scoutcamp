import { Component, OnInit, inject, TemplateRef, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '@app/auth/services/auth.service';
import { Camping } from '@app/core/models/camping';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { UserService } from '@app/user/services/user.service';
import { bookingColumns } from '@app/camping/components/booking-columns';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';

@Component({
    selector: 'app-admin-bookings',
    templateUrl: './admin-bookings.component.html',
    styleUrl: './admin-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BookingDetailComponent, PanelComponent, TableComponent, TranslatePipe]
})

export class AdminBookingsComponent implements OnInit {
  protected columns:any = []
  protected translate = inject(TranslateService);
  protected userService = inject(UserService);
  protected authService = inject(AuthService);
  protected dialog = inject(MatDialog);
  protected actualBooking: any = null;
  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');


  setColumns = () => {
    this.columns = [
      {
        field: 'camping',
        name: this.translate.instant('campsite.campsite'),
        preRender: (camping: Camping) => camping?.name ?? '—',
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
}
