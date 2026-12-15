import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Lodging } from '@app/camping/models/lodging';
import { formatNumber } from '@utils/functions';

/** Desglose del precio de una reserva. */
@Component({
    selector: 'app-price-summary',
    template: `
      @for (lodging of lodgings; track lodging._id) {
        <div>
          <span>
            {{ amounts[lodging._id] }} × {{ lodging.name }},
            {{ nights }} {{ (nights === 1 ? 'campsite.night' : 'campsite.nights') | translate }}
          </span>
          <span>{{ price(getCost(lodging)) }}</span>
        </div>
      }
      <div class="total">
        <span>{{ 'common.total' | translate }}</span>
        <span>{{ price(total) }}</span>
      </div>
    `,
    styleUrl: './price-summary.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class PriceSummaryComponent {
  /** Solo los alojamientos elegidos. */
  @Input({ required: true }) lodgings: Lodging[] = [];
  @Input({ required: true }) amounts: Record<string, number> = {};
  @Input({ required: true }) nights = 0;

  get total(): number {
    return this.lodgings.reduce((sum, lodging) => sum + this.getCost(lodging), 0);
  }

  getCost(lodging: Lodging): number {
    return this.amounts[lodging._id] * this.nights * lodging.feePerNight;
  }

  price(amount: number): string {
    return formatNumber(amount, { currency: ' €' });
  }
}
