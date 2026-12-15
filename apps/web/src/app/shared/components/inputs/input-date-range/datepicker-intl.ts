import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { TranslateService } from '@ngx-translate/core';

/** Textos del calendario de Material en el idioma activo. */
@Injectable()
export class AppDatepickerIntl extends MatDatepickerIntl {
  private translate = inject(TranslateService);

  constructor() {
    super();
    this.setLabels();
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe(() => this.setLabels());
  }

  private setLabels() {
    const text = (key: string) => this.translate.instant(`calendar.${key}`);
    this.calendarLabel = text('calendar');
    this.openCalendarLabel = text('open');
    this.closeCalendarLabel = text('close');
    this.prevMonthLabel = text('prevMonth');
    this.nextMonthLabel = text('nextMonth');
    this.prevYearLabel = text('prevYear');
    this.nextYearLabel = text('nextYear');
    this.prevMultiYearLabel = text('prevYears');
    this.nextMultiYearLabel = text('nextYears');
    this.switchToMonthViewLabel = text('chooseDate');
    this.switchToMultiYearViewLabel = text('chooseMonth');
    this.changes.next();
  }
}
