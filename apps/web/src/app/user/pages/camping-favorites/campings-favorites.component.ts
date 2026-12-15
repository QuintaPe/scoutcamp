import {
  Component,
  Input,
  inject,
  ViewEncapsulation,
  Type,
  ChangeDetectionStrategy
} from '@angular/core';
import { CampingService } from '@app/camping/services/camping.service';
import { Camping } from '@models/camping';
import { CampingRowComponent } from '../../../camping/components/camping-row/camping-row.component';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { TableComponent } from '../../../shared/components/table/table.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-campings-favorites',
    templateUrl: './campings-favorites.component.html',
    styleUrls: ['./campings-favorites.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, TableComponent, TranslatePipe]
})
export class CampingsFavoritesComponent {
  @Input() lat: string = '';
  @Input() lng: string = '';
  @Input() type: string = '';
  @Input() entryDate: string = '';
  @Input() exitDate: string = '';
  @Input() capacity: string = '';

  location = ''
  forceFetch: number = 0;
  camping: Camping | null = null;
  campingRowType: Type<any> = CampingRowComponent;
  protected componentInputs = ["_id", "name", "description", "images", "ratings", "relation",
  "location", "createdAt", "loading", "totalCapacity"];

  private campingService = inject(CampingService);

  getFavoriteCampings = async (page: number, size: number) => {
    return this.campingService.getFavoriteCampings({ page, size })
  }
}
