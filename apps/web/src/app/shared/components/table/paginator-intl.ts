import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslateService } from '@ngx-translate/core';

/** Textos del paginador de Material en el idioma activo. */
@Injectable()
export class AppPaginatorIntl extends MatPaginatorIntl {
  private translate = inject(TranslateService);

  constructor() {
    super();
    this.setLabels();
    this.translate.onLangChange.pipe(takeUntilDestroyed()).subscribe(() => this.setLabels());
  }

  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    const start = length ? page * pageSize + 1 : 0;
    const end = Math.min((page + 1) * pageSize, length);
    return `${start} – ${end} ${this.translate.instant('common.of')} ${length}`;
  };

  private setLabels() {
    this.itemsPerPageLabel = this.translate.instant('common.showPerPage');
    this.firstPageLabel = this.translate.instant('common.firstPage');
    this.previousPageLabel = this.translate.instant('common.previousPage');
    this.nextPageLabel = this.translate.instant('common.nextPage');
    this.lastPageLabel = this.translate.instant('common.lastPage');
    this.changes.next();
  }
}
