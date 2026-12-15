import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { CAMPING_CARD_INPUTS, CampingCardComponent } from '@app/camping/components/camping-card/camping-card.component';
import { PanelComponent } from '@shared/components/panel/panel.component';
import { TableComponent } from '@shared/components/table/table.component';

@Component({
    selector: 'app-campings-favorites',
    templateUrl: './campings-favorites.component.html',
    styleUrl: './campings-favorites.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TableComponent, TranslatePipe]
})
export class CampingsFavoritesComponent {
  protected readonly cardComponent = CampingCardComponent;
  protected readonly componentInputs = CAMPING_CARD_INPUTS;

  private campingService = inject(CampingService);

  getFavoriteCampings = (page: number, size: number) => {
    return this.campingService.getFavoriteCampings({ page, size });
  }
}
