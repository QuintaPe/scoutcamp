import { Injectable } from '@angular/core';

export interface BookingSelection {
  camping: string;
  entryDate: string;
  exitDate: string;
  /** Unidades elegidas de cada alojamiento, por id. */
  lodgings: Record<string, number>;
}

const STORAGE_KEY = 'booking';

/** Lo elegido en la ficha. Se guarda en la pestaña para no perderlo al acceder o recargar. */
@Injectable({ providedIn: 'root' })
export class BookingService {
  setBookingData(data: BookingSelection) {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  getBookingData(camping: string): BookingSelection | null {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? 'null');
    return data?.camping === camping ? data : null;
  }

  clear() {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}
