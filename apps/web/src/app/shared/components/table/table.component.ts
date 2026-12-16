import {
  Component,
  Input,
  OnInit,
  Type,
  SimpleChanges,
  OnChanges,
  signal,
  ChangeDetectionStrategy,
  output,
  reflectComponentType
} from '@angular/core';
import { NgTemplateOutlet, NgComponentOutlet } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { RowMenuComponent } from './rowMenu/row-menu.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { ButtonComponent } from '../button/button.component';
import { DynamicIoModule } from 'ng-dynamic-component';
import { MediaCellComponent } from './media-cell/media-cell.component';
import { TranslatePipe } from '@ngx-translate/core';
import { AppPaginatorIntl } from './paginator-intl';
import { EmptyKind, EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';

@Component({
    selector: 'app-table',
    templateUrl: './table.component.html',
    styleUrl: './table.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
    EmptyStateComponent,
    RowMenuComponent,
    SkeletonComponent,
    MediaCellComponent,
    MatPaginatorModule,
    DynamicIoModule,
    TranslatePipe,
    NgComponentOutlet,
    NgTemplateOutlet,
    MatIconModule,
    ButtonComponent
],
    providers: [{ provide: MatPaginatorIntl, useClass: AppPaginatorIntl }]
})
export class TableComponent implements OnInit, OnChanges {
  @Input() columns: any[] = [];
  @Input() fetch?: any;
  @Input() pageSize: number = 10;
  @Input() mode: string = 'row';
  @Input() rowComponent!: Type<any>;
  @Input() componentInputs!: string[];
  @Input() externalInputs: any = {};
  @Input() forceFetch: number = 0;
  /** Vuelve a la primera página con cada forceFetch (búsquedas nuevas). */
  @Input() resetPageOnFetch = false;
  /** En modo componente, coloca las filas en rejilla (tarjetas). */
  @Input() grid = false;
  @Input() showPagination: boolean = true;
  /** Qué decir cuando no hay filas; la acción se proyecta con emptyAction. */
  @Input() empty: EmptyKind = 'generic';
  readonly onClickRow = output<any>();
  /** Muestra las filas como clicables (cuando el padre escucha onClickRow). */
  @Input() clickableRows = false;

  protected readonly PAGE_SIZES = [5, 10, 25, 100];

  search: string = '';
  filtersValue: any = {};
  sortedColumn: { name: string; sort: string } = { name: '', sort: '' };
  actualPage = 0;
  actualPageSize = 10;
  loading: boolean = true;
  failed = false;
  rows = signal<{ items: any[]; total: number }>({ items: [], total: 0 });
  protected rowOutputs: Record<string, () => void> = {};
  private lastRequest = 0;

  fetchPage = async (): Promise<void> => {
    if (!this.fetch) {
      return;
    }
    const request = ++this.lastRequest;
    this.loading = true;
    this.failed = false;
    const sort = this.sortedColumn.sort
      ? `${this.sortedColumn.sort}${this.sortedColumn.name}`
      : '';

    try {
      const rows = await this.fetch(
        this.actualPage, this.actualPageSize, this.search, this.filtersValue, sort
      );
      // Si mientras tanto se ha pedido otra página, esta respuesta ya no vale.
      if (request !== this.lastRequest) {
        return;
      }
      // Página que ha quedado vacía (p. ej. al borrar su último elemento).
      if (!rows.items.length && rows.total && this.actualPage > 0) {
        this.actualPage--;
        return this.fetchPage();
      }
      this.rows.set(rows);
    } catch {
      if (request !== this.lastRequest) {
        return;
      }
      this.failed = true;
    }
    this.loading = false;
  };

  get skeletonRows(): number[] {
    return Array.from({ length: Math.min(this.actualPageSize || 5, this.grid ? 6 : 4) }, (_, i) => i);
  }

  /** Solo la primera vez: después se mantienen las filas hasta que llegan las nuevas. */
  get showSkeleton(): boolean {
    return this.loading && !this.rows().items.length;
  }

  get isEmpty(): boolean {
    return !this.loading && !this.failed && !this.rows().total;
  }

  ngOnInit(): void {
    // Las filas que se pueden modificar avisan con onChange; el resto no lo tiene.
    if (this.rowComponent && reflectComponentType(this.rowComponent)?.outputs.some((o) => o.propName === 'onChange')) {
      this.rowOutputs = { onChange: this.fetchPage };
    }
    this.actualPageSize = this.pageSize;
    this.fetchPage();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['forceFetch'] && this.forceFetch > 0) {
      if (this.resetPageOnFetch) {
        this.actualPage = 0;
      }
      this.fetchPage();
    }
  }

  changePage({ pageIndex, pageSize }: PageEvent) {
    this.actualPage = pageIndex;
    this.actualPageSize = pageSize;
    this.fetchPage();
  }

  getSort(column: any): 'ascending' | 'descending' | 'none' | null {
    if (!column.sortable) {
      return null;
    }
    const { name, sort } = this.sortedColumn;
    if (!sort || name !== (column.sortableField || column.field)) {
      return 'none';
    }
    return sort === '+' ? 'ascending' : 'descending';
  }

  sortTable = async (column: any) => {
    if (column.sortable) {
      const columnName = column.sortableField || column.field;
      if (columnName) {
        let sort = '+';
        if (this.sortedColumn && this.sortedColumn.name === columnName) {
          if (this.sortedColumn.sort === '') {
            sort = '+';
          } else if (this.sortedColumn.sort === '+') {
            sort = '-';
          } else {
            sort = '';
          }
        }
        this.sortedColumn = { name: columnName, sort };
        this.fetchPage();
      }
    }
  };

  renderField = (row: any, column: any) => {
    const columnField = column.field || '';
    return column.preRender
      ? column.preRender(row[columnField], row)
      : row[columnField];
  };

  /** Fila de espera, con la misma forma que las de verdad. */
  skeletonInputs(id: number) {
    return { ...this.externalInputs, _id: id, loading: true };
  }

  rowInputs(row: any) {
    const auxInputs: {[key: string]: any} = {}
    this.componentInputs.forEach(input => {
      auxInputs[input] = row[input];
    })
    Object.keys(this.externalInputs).forEach((key: string) => {
      auxInputs[key] = this.externalInputs[key];
    })
    return auxInputs;
  }
}
