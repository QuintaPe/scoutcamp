import { Component, Input, OnChanges, OnInit, SimpleChanges, inject, TemplateRef, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { AuthService } from '@app/auth/services/auth.service';
import { PopupService } from '@app/shared/components/popup/popup.service';
import { UserService } from '@app/user/services/user.service';
import { campingMedia } from '@app/camping/components/media-cells';
import { BookingStatusComponent } from '@app/camping/components/booking-status/booking-status.component';
import { BookingDetailComponent } from '@app/camping/components/booking-detail/booking-detail.component';
import { ListToolbarComponent } from '@shared/components/list-toolbar/list-toolbar.component';
import { daysBetweenDates, formatNumber, formatRange, getFullName } from '@utils/functions';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';

@Component({
    selector: 'app-admin-bookings',
    templateUrl: './admin-bookings.component.html',
    styleUrl: './admin-bookings.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BookingDetailComponent, ListToolbarComponent, PanelComponent, TableComponent, TranslatePipe]
})

export class AdminBookingsComponent implements OnInit, OnChanges {
  /** Búsqueda y filtro, de la dirección. */
  @Input() q?: string;
  @Input() filter?: string;
  protected refresh = 0;
  protected readonly options = [
    { value: '', name: 'list.allBookings' },
    { value: 'pending', name: 'list.pending' },
    { value: 'accepted', name: 'list.accepted' },
    { value: 'rejected', name: 'list.rejected' },
    { value: 'cancelled', name: 'list.cancelled' },
  ];

  protected columns:any = []
  protected translate = inject(TranslateService);
  protected userService = inject(UserService);
  protected authService = inject(AuthService);
  private popupService = inject(PopupService);
  protected actualBooking: any = null;
  readonly popupInfoTemplate = viewChild<TemplateRef<any>>('popupInfoTemplate');


  setColumns = () => {
    this.columns = [
      {
        type: 'media',
        name: this.translate.instant('campsite.campsite'),
        media: ({ camping }: any) => campingMedia(camping),
      },
      {
        type: 'text',
        name: this.translate.instant('list.bookedBy'),
        text: ({ user }: any) => ({ title: getFullName(user?.attributes).trim() || '—', subtitle: user?.email }),
      },
      {
        field: 'entryDate',
        type: 'text',
        name: this.translate.instant('list.stay'),
        sortable: true,
        text: ({ entryDate, exitDate }: any) => {
          const nights = daysBetweenDates(exitDate, entryDate);
          return {
            title: formatRange(entryDate, exitDate, this.translate.getCurrentLang() ?? 'es'),
            subtitle: `${nights} ${this.translate.instant(nights === 1 ? 'campsite.night' : 'campsite.nights')}`,
          };
        },
      },
      {
        field: 'totalCost',
        name: this.translate.instant('campsite.price'),
        sortable: true,
        preRender: (price: number) => formatNumber(price, { currency: ' €' }),
      },
      {
        field: 'status',
        name: this.translate.instant('campsite.status'),
        sortable: true,
        type: 'component',
        component: BookingStatusComponent,
        componentInputs: ({ status }: any) => ({ status }),
        componentOutputs: () => ({}),
      },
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

  ngOnChanges(changes: SimpleChanges): void {
    // La primera carga la hace la propia tabla.
    if (Object.values(changes).some((change) => !change.firstChange)) {
      this.refresh += 1;
    }
  }

  getBookings = (page: number, size: number, _search: string, _filters: unknown, sort: string) => {
    return this.userService.getUserBooking(this.authService.user._id, {
      page, size, search: this.q, filters: this.filter ? { status: this.filter } : {}, sort: sort || '-entryDate',
    });
  };

  showBookInfo = (_id: string, row: any) => {
    this.actualBooking = row;
    this.popupService.open(
      this.translate.instant('campsite.bookingData'),
      this.popupInfoTemplate(),
    );
  }
}
