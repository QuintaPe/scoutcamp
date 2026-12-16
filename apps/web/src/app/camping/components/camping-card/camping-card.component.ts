import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SkeletonComponent } from '@app/shared/components/skeleton/skeleton.component';
import environment from 'src/environments/environment';
import { FavoriteButtonComponent } from '../favorite-button/favorite-button.component';

/** Campos del campamento que pinta la tarjeta (los pide app-table). */
export const CAMPING_CARD_INPUTS = ['_id', 'name', 'description', 'images', 'ratings', 'relation',
  'location', 'distance', 'lodgings', 'totalCapacity', 'availableCapacity'];

@Component({
    selector: 'app-camping-card',
    templateUrl: './camping-card.component.html',
    styleUrl: './camping-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, DecimalPipe, MatIconModule, TranslatePipe, SkeletonComponent, FavoriteButtonComponent]
})
export class CampingCardComponent {
  @Input() _id = '';
  @Input() name = '';
  @Input() description = '';
  @Input() images: string[] | null = [];
  @Input() location: any = null;
  @Input() distance: number | null = null;
  @Input() ratings: any = null;
  @Input() relation: any = null;
  @Input() lodgings: any[] | null = [];
  @Input() totalCapacity = 0;
  // Sin valor por defecto: 0 plazas libres no es lo mismo que no saberlo.
  @Input({ transform: (value: number | undefined) => value ?? null }) availableCapacity: number | null = null;
  @Input() entryDate = '';
  @Input() exitDate = '';
  @Input() loading = false;
  /** A lo ancho, con la foto a la izquierda; en el móvil, como las demás. */
  @Input() wide = false;

  protected imageFailed = false;

  get image(): string {
    return this.images?.length ? environment.api.FILES_BASE_URL + this.images[0] : '';
  }

  get minPrice(): number | null {
    const prices = (this.lodgings ?? []).map((lodging) => lodging.feePerNight);
    return prices.length ? Math.min(...prices) : null;
  }

  get queryParams() {
    return this.entryDate && this.exitDate ? { entryDate: this.entryDate, exitDate: this.exitDate } : {};
  }
}
