import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { PriceSummaryComponent } from '@app/camping/components/price-summary/price-summary.component';
import { Lodging } from '@app/camping/models/lodging';
import { BookingSelection, BookingService } from '@app/camping/services/booking.service';
import { CampingService } from '@app/camping/services/camping.service';
import { CAMPINGS_ROUTES, USER_ROUTES } from '@app/core/routes';
import { ErrorService } from '@app/core/services/errors.service';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { TrailService } from '@app/core/services/trail.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { DialogService } from '@shared/components/dialog/dialog.service';
import { InputTextComponent } from '@shared/components/inputs/input-text/input-text.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { daysBetweenDates, formatDate } from '@utils/functions';
import { EMAIL_PATTERN, PHONE_PATTERN } from '@utils/patterns';
import environment from 'src/environments/environment';

/** Último paso de la reserva: datos del responsable y resumen del precio. */
@Component({
    selector: 'app-camping-booking',
    templateUrl: './camping-booking.component.html',
    styleUrl: './camping-booking.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BreadcrumbComponent, ReactiveFormsModule, RouterLink, SkeletonComponent, InputTextComponent, ButtonComponent, PriceSummaryComponent, TranslatePipe]
})
export class CampingBookingComponent implements OnInit {
  @Input() id = '';

  protected camping: any = null;
  protected selection: BookingSelection | null = null;
  /** Alojamientos elegidos que siguen libres. */
  protected lodgings: Lodging[] = [];
  protected available = false;
  protected loading = true;
  protected failed = false;
  protected saving = false;
  protected imageFailed = false;
  protected readonly formatDate = formatDate;
  protected readonly form = new FormGroup({
    firstname: new FormControl('', [Validators.required]),
    lastname: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.pattern(EMAIL_PATTERN)]),
    phone: new FormControl('', [Validators.required, Validators.pattern(PHONE_PATTERN)]),
  });

  private campingService = inject(CampingService);
  private bookingService = inject(BookingService);
  private authService = inject(AuthService);
  private dialogService = inject(DialogService);
  private errorService = inject(ErrorService);
  private router = inject(Router);
  private trail = inject(TrailService);

  ngOnInit() {
    this.selection = this.bookingService.getBookingData(this.id);
    if (!this.selection) {
      this.router.navigateByUrl(CAMPINGS_ROUTES.setCamping(this.id), { replaceUrl: true });
      return;
    }
    const { email, attributes } = this.authService.user;
    this.form.patchValue({
      email,
      firstname: attributes.firstname,
      lastname: attributes.lastname,
      phone: attributes.phone,
    });
    this.load();
  }

  get nights(): number {
    return daysBetweenDates(this.selection.exitDate as any, this.selection.entryDate as any);
  }

  get image(): string {
    const image = this.camping.images?.[0];
    return image ? environment.api.FILES_BASE_URL + image._id : '';
  }

  async load() {
    this.loading = true;
    this.failed = false;
    const { entryDate, exitDate, lodgings } = this.selection;
    try {
      const [camping, { items }] = await Promise.all([
        this.campingService.getCamping(this.id),
        this.campingService.getAvailableLodgings(this.id, entryDate, exitDate, {}),
      ]);
      this.camping = camping;
      this.trail.setName(`/campings/${this.id}`, camping.name);
      this.lodgings = items.filter((lodging: Lodging) => lodgings[lodging._id]);
      // Pueden haberse reservado desde que se eligieron.
      this.available = this.lodgings.length === Object.keys(lodgings).length
        && this.lodgings.every((lodging) => lodging.availables >= lodgings[lodging._id]);
    } catch {
      this.failed = true;
    }
    this.loading = false;
  }

  async createBooking() {
    if (!this.available || this.saving || !this.errorService.validateForm(this.form)) {
      return;
    }
    const { entryDate, exitDate, lodgings } = this.selection;
    this.saving = true;
    try {
      await this.campingService.createCampingBooking(this.id, {
        entryDate,
        exitDate,
        lodgings,
        manager: this.form.value,
        paymentMethod: 'VISA',
      });
    } catch (error: any) {
      this.errorService.setError(error);
      this.saving = false;
      if (error?.name === 'lodgings_unavailable') {
        this.load();
      }
      return;
    }
    this.bookingService.clear();
    this.saving = false;
    await this.dialogService.open('booked');
    this.router.navigateByUrl(USER_ROUTES.BOOKINGS.url);
  }
}
