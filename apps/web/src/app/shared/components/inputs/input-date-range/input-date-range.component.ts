import { Component, Input, Output, EventEmitter, ViewEncapsulation, ChangeDetectionStrategy, inject, viewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

import { ReactiveFormsModule } from '@angular/forms';
import { MatDateRangePicker, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { APP_DATE_FORMATS, AppDateAdapter, fromIsoDate, toIsoDate } from './date-adapter';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-input-date-range',
    templateUrl: './input-date-range.component.html',
    styleUrls: ['./input-date-range.component.scss'],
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
    ]
})
export class InputDateRangeComponent {
  @Input() class: string = '';
  @Input() preText: string = '';
  @Input() isDisabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() value: any = null;
  @Output() valueChange = new EventEmitter<any>();

  dateRange: FormGroup;
  readonly rangePicker = viewChild(MatDateRangePicker);

  constructor() {
    const dateAdapter = inject<DateAdapter<Date>>(DateAdapter);
    const authService = inject(AuthService);
    const translate = inject(TranslateService);

    const lang = authService.user?.lang || translate.getBrowserLang() || 'es';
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

  openCalendar() {
    this.rangePicker().open();
  }
}
