import { Component, Input, OnChanges, SimpleChanges, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { CAMPINGS_ROUTES } from '@app/core/routes';
import { TranslatePipe } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { PanelComponent } from '@shared/components/panel/panel.component';
import { CampingSearcherComponent } from '@shared/components/camping-searcher/camping-searcher.component';
import { TableComponent } from '@shared/components/table/table.component';
import { CAMPING_CARD_INPUTS, CampingCardComponent } from '../../components/camping-card/camping-card.component';

/** Resultados de búsqueda. Los criterios viven en la URL (withComponentInputBinding). */
import { ButtonComponent } from '@shared/components/button/button.component';

@Component({
    selector: 'app-campings-list',
    templateUrl: './campings-list.component.html',
    styleUrl: './campings-list.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, PanelComponent, CampingSearcherComponent, TableComponent, TranslatePipe]
})
export class CampingsListComponent implements OnChanges {
  @Input() location = '';
  @Input() lat = '';
  @Input() lng = '';
  @Input() type = '';
  @Input() entryDate = '';
  @Input() exitDate = '';
  @Input() capacity = '';

  protected resolvedLocation = '';
  protected forceFetch = 0;
  protected readonly cardComponent = CampingCardComponent;
  protected readonly componentInputs = CAMPING_CARD_INPUTS;

  private campingService = inject(CampingService);
  private router = inject(Router);

  ngOnChanges(changes: SimpleChanges): void {
    // La primera carga la hace la propia tabla.
    if (Object.values(changes).some((change) => !change.firstChange)) {
      this.forceFetch += 1;
    }
  }

  get isFiltered(): boolean {
    return !!(this.lat || this.entryDate || this.capacity);
  }

  clearSearch() {
    this.router.navigate(['/', CAMPINGS_ROUTES.CAMPINGS.url]);
  }

  getCampingList = (page: number, size: number) => {
    return this.campingService.getAvailableCampings({ page, size }, {
      lat: +this.lat || undefined,
      lng: +this.lng || undefined,
      entryDate: this.entryDate,
      exitDate: this.exitDate,
      capacity: +this.capacity || undefined,
    });
  }
}
