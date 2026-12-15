import { Component, Input, OnChanges, SimpleChanges, ViewEncapsulation, ChangeDetectionStrategy, inject, viewChild, output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

import { ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerIntl, MatDateRangePicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { pickLang } from '@utils/language';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { APP_DATE_FORMATS, AppDateAdapter, fromIsoDate, toIsoDate } from './date-adapter';
import { AppDatepickerIntl } from './datepicker-intl';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-input-date-range',
    templateUrl: './input-date-range.component.html',
    styleUrl: './input-date-range.component.scss',
    imports: [
    TranslatePipe,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    providers: [
        { provide: DateAdapter, useClass: AppDateAdapter },
        { provide: MAT_DATE_FORMATS, useValue: APP_DATE_FORMATS },
        { provide: MatDatepickerIntl, useClass: AppDatepickerIntl },
    ]
})
export class InputDateRangeComponent implements OnChanges {
  @Input() class: string = '';
  @Input() preText: string = '';
  @Input() isDisabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() value: any = null;
  readonly valueChange = output<any>();

  dateRange: FormGroup;
  readonly rangePicker = viewChild(MatDateRangePicker);

  constructor() {
    const dateAdapter = inject<DateAdapter<Date>>(DateAdapter);
    const translate = inject(TranslateService);

    const lang = pickLang(translate.getCurrentLang());
    dateAdapter.setLocale(lang);
    // El calendario sigue al idioma elegido en el selector.
    translate.onLangChange
      .pipe(takeUntilDestroyed())
      .subscribe(({ lang }) => dateAdapter.setLocale(lang));
  }

  ngOnInit(): void {
    this.dateRange = new FormGroup({
      start: new FormControl(),
      end: new FormControl(),
    });

    if (this.value) {
      this.dateRange.patchValue({
        start: fromIsoDate(this.value.start),
        end: fromIsoDate(this.value.end),
      });
    }

    this.dateRange.valueChanges.subscribe((value) => {
      this.valueChange.emit({
        start: toIsoDate(value?.start),
        end: toIsoDate(value?.end),
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['value'] || !this.dateRange) {
      return;
    }
    const { start, end } = this.dateRange.value;
    const { start: newStart = null, end: newEnd = null } = this.value ?? {};
    // Solo si cambia desde fuera: no pisar lo que se está escribiendo.
    if (toIsoDate(start) !== (newStart || null) || toIsoDate(end) !== (newEnd || null)) {
      this.dateRange.setValue({ start: fromIsoDate(newStart), end: fromIsoDate(newEnd) }, { emitEvent: false });
    }
  }

  openCalendar() {
    this.rangePicker().open();
  }
}
