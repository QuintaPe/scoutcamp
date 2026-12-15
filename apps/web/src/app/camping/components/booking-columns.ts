import { TranslateService } from '@ngx-translate/core';
import { formatDate, formatNumber, getFullName } from '@utils/functions';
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

/** Celda principal con la foto, el nombre y el lugar de un campamento. */
export const campingMedia = (camping?: { name: string; images?: string[]; location?: { locality?: string } }) => ({
  image: camping?.images?.[0],
  title: camping?.name ?? '—',
  subtitle: camping?.location?.locality,
});

/** Celda principal con el avatar y el nombre de una persona. */
export const userMedia = (user?: any, subtitle?: string) => ({
  avatar: true,
  image: user?.attributes?.avatar?._id ?? user?.attributes?.avatar,
  title: getFullName(user?.attributes),
  subtitle,
});
