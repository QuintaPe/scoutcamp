import { TranslateService } from '@ngx-translate/core';
import { formatDate, formatNumber } from '@utils/functions';
import { BookingStatusComponent } from './booking-status/booking-status.component';

/** Columnas comunes a todas las tablas de reservas. */
export const bookingColumns = (translate: TranslateService) => [
  {
    field: 'entryDate',
    name: translate.instant('campsite.entryDate'),
    sortable: true,
    preRender: (date: string) => formatDate(date),
  },
  {
    field: 'exitDate',
    name: translate.instant('campsite.exitDate'),
    sortable: true,
    preRender: (date: string) => formatDate(date),
  },
  {
    field: 'totalCost',
    name: translate.instant('campsite.price'),
    sortable: true,
    preRender: (price: number) => formatNumber(price, { currency: ' €' }),
  },
  {
    field: 'status',
    name: translate.instant('campsite.status'),
    sortable: true,
    type: 'component',
    component: BookingStatusComponent,
    componentInputs: ({ status }: any) => ({ status }),
    componentOutputs: () => ({}),
  },
];
