import { Input, Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { BookingService } from '@app/camping/services/booking.service';
import { CampingService } from '@app/camping/services/camping.service';
import { AUTH_ROUTES, CAMPINGS_ROUTES } from '@app/core/routes';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputDateRangeComponent } from '@shared/components/inputs/input-date-range/input-date-range.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { daysBetweenDates, formatNumber } from '@utils/functions';

interface Lodging {
  _id: string;
  name: string;
  capacity: number;
  feePerNight: number;
  /** Unidades libres; solo cuando se consulta con fechas. */
  availables?: number;
}

/** Elección de fechas y alojamientos, con el precio total. */
@Component({
    selector: 'app-camping-view-booking',
    templateUrl: './camping-view-booking.component.html',
    styleUrl: './camping-view-booking.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [InputDateRangeComponent, ButtonComponent, SkeletonComponent, MatIconModule, TranslatePipe]
})
export class CampingViewBookingComponent implements OnInit {
  @Input() camping = '';
  @Input() entryDate = '';
  @Input() exitDate = '';

  protected lodgings: Lodging[] = [];
  /** Unidades elegidas de cada alojamiento, por id. */
  protected amounts: Record<string, number> = {};
  protected loading = true;
  protected failed = false;
  private lastRequest = 0;

  private router = inject(Router);
  private campingService = inject(CampingService);
  private bookingService = inject(BookingService);
  protected authService = inject(AuthService);

  ngOnInit(): void {
    this.fetchLodgings();
  }

  get nights(): number {
    return this.entryDate && this.exitDate ? daysBetweenDates(this.exitDate as any, this.entryDate as any) : 0;
  }

  get hasDates(): boolean {
    return this.nights > 0;
  }

  get selected(): Lodging[] {
    return this.lodgings.filter((lodging) => this.amounts[lodging._id]);
  }

  get total(): number {
    return this.selected.reduce((sum, lodging) => sum + this.getCost(lodging), 0);
  }

  getCost(lodging: Lodging): number {
    return this.amounts[lodging._id] * this.nights * lodging.feePerNight;
  }

  price(amount: number): string {
    return formatNumber(amount, { currency: ' €' });
  }

  handleDateChange({ start, end }: { start: string | null; end: string | null }) {
    const hadDates = this.hasDates;
    this.entryDate = start ?? '';
    this.exitDate = end ?? '';
    // Lo elegido valía para las fechas anteriores.
    this.amounts = {};
    if (this.hasDates || hadDates) {
      this.fetchLodgings();
    }
  }

  async fetchLodgings() {
    const request = ++this.lastRequest;
    this.loading = true;
    this.failed = false;
    let lodgings: Lodging[] = [];
    let failed = false;
    try {
      const response = this.hasDates
        ? await this.campingService.getAvailableLodgings(this.camping, this.entryDate, this.exitDate, {})
        : await this.campingService.getCampingLodgings(this.camping);
      lodgings = response.items;
    } catch {
      failed = true;
    }
    if (request === this.lastRequest) {
      this.lodgings = lodgings;
      this.failed = failed;
      this.loading = false;
    }
  }

  changeAmount(lodging: Lodging, change: number) {
    const amount = (this.amounts[lodging._id] ?? 0) + change;
    if (amount > 0) {
      this.amounts[lodging._id] = Math.min(amount, lodging.availables ?? 0);
    } else {
      delete this.amounts[lodging._id];
    }
  }

  goToBooking() {
    this.bookingService.setBookingData({
      camping: this.camping,
      lodgings: this.amounts,
      entryDate: this.entryDate,
      exitDate: this.exitDate,
    });

    const bookingUrl = CAMPINGS_ROUTES.setBookCamping(this.camping);
    this.router.navigateByUrl(
      this.authService.user ? bookingUrl : `${AUTH_ROUTES.LOGIN.url}?redirectTo=${bookingUrl}`
    );
  }
}
