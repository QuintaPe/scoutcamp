import { Injectable } from '@angular/core';
import { MAT_NATIVE_DATE_FORMATS, MatDateFormats, NativeDateAdapter } from '@angular/material/core';

const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local en formato ISO (aaaa-mm-dd), que es lo que espera la API. */
export const toIsoDate = (date: Date | null): string | null =>
  date ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : null;

/** aaaa-mm-dd → Date local (new Date('aaaa-mm-dd') la interpretaría en UTC). */
export const fromIsoDate = (value: string | null | undefined): Date | null => {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? new Date(+match[1], +match[2] - 1, +match[3]) : null;
};

const INPUT_FORMAT = 'dd/mm/yyyy';

/**
 * Adaptador nativo de Material que escribe y entiende las fechas del campo
 * como dd/mm/aaaa en cualquier idioma. Los nombres de meses y días del
 * calendario siguen saliendo de Intl con el idioma activo.
 */
@Injectable()
export class AppDateAdapter extends NativeDateAdapter {
  override parse(value: unknown, parseFormat?: unknown): Date | null {
    if (typeof value === 'string') {
      const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (match) {
        const [day, month, year] = [+match[1], +match[2] - 1, +match[3]];
        const date = new Date(year, month, day);
        const valid = date.getFullYear() === year && date.getMonth() === month && date.getDate() === day;
        return valid ? date : this.invalid();
      }
    }
    return super.parse(value, parseFormat);
  }

  override format(date: Date, displayFormat: object | string): string {
    if (displayFormat === INPUT_FORMAT) {
      return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
    }
    return super.format(date, displayFormat as object);
  }
}

export const APP_DATE_FORMATS: MatDateFormats = {
  parse: { dateInput: INPUT_FORMAT },
  display: { ...MAT_NATIVE_DATE_FORMATS.display, dateInput: INPUT_FORMAT },
};
