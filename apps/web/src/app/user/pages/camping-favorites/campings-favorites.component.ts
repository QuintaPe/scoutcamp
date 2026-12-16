import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { CAMPING_CARD_INPUTS, CampingCardComponent } from '@app/camping/components/camping-card/camping-card.component';
import { CAMPINGS_ROUTES } from '@app/core/routes';
import { ButtonComponent } from '@shared/components/button/button.component';
import { PanelComponent } from '@shared/components/panel/panel.component';
import { TableComponent } from '@shared/components/table/table.component';

@Component({
    selector: 'app-campings-favorites',
    templateUrl: './campings-favorites.component.html',
    styleUrl: './campings-favorites.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, PanelComponent, TableComponent, TranslatePipe]
})
export class CampingsFavoritesComponent {
  protected readonly cardComponent = CampingCardComponent;
  protected readonly componentInputs = CAMPING_CARD_INPUTS;

  private campingService = inject(CampingService);
  private router = inject(Router);

  explore() {
    this.router.navigateByUrl(CAMPINGS_ROUTES.CAMPINGS.url);
  }

  getFavoriteCampings = (page: number, size: number) => {
    return this.campingService.getFavoriteCampings({ page, size });
  }
}
