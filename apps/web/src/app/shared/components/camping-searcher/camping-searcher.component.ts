import {
  Component,
  OnChanges,
  OnInit,
  Input,
  SimpleChanges,
  ViewEncapsulation,
  inject,
  ChangeDetectionStrategy,
  output
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ErrorService } from '@app/core/services/errors.service';
import { CAMPINGS_ROUTES } from '@app/core/routes';
import { ButtonComponent } from '../button/button.component';
import { InputTextComponent } from '../inputs/input-text/input-text.component';
import { InputDateRangeComponent } from '../inputs/input-date-range/input-date-range.component';
import { InputCitiesComponent } from '../inputs/input-cities/input-cities.component';

/** Buscador de campamentos. Ningún campo es obligatorio; navega a la lista. */
@Component({
    selector: 'app-camping-searcher',
    templateUrl: 'camping-searcher.component.html',
    styleUrl: 'camping-searcher.component.scss',
    imports: [
        FormsModule,
        InputTextComponent,
        InputCitiesComponent,
        InputDateRangeComponent,
        ButtonComponent,
        TranslatePipe,
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None
})
export class CampingSearcherComponent implements OnInit, OnChanges {
  @Input() location = '';
  @Input() lat = '';
  @Input() lng = '';
  @Input() type = '';
  @Input() entryDate = '';
  @Input() exitDate = '';
  @Input() capacity = '';
  /** Nombre del lugar cuando la URL solo trae coordenadas (enlaces antiguos). */
  readonly locationResolved = output<string>();
  protected loading = false;

  private errorService = inject(ErrorService);
  private translate = inject(TranslateService);
  private router = inject(Router);

  ngOnInit(): void {
    if (!this.location && this.lat && this.lng) {
      this.resolveLocation();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Los parámetros que no están en la URL llegan como undefined.
    for (const name of Object.keys(changes) as ('location' | 'entryDate' | 'exitDate' | 'capacity')[]) {
      this[name] ??= '';
    }
  }

  handleCityChange(place: any) {
    this.location = place.location;
    this.lat = place.lat ?? '';
    this.lng = place.lng ?? '';
    this.type = place.type ?? '';
  }

  handleDateChange(dates: any) {
    this.entryDate = dates.start ?? '';
    this.exitDate = dates.end ?? '';
  }

  async search() {
    if (!!this.entryDate !== !!this.exitDate) {
      const missing = this.entryDate ? 'exitDate' : 'entryDate';
      this.errorService.setError({ name: 'required', field: this.translate.instant(`campsite.${missing}`) });
      return;
    }

    if (this.location && !(this.lat && this.lng)) {
      this.loading = true;
      const found = await this.geocode({ address: this.location });
      this.loading = false;
      if (!found) {
        this.errorService.setError({ name: 'location_not_found' });
        return;
      }
      this.handleCityChange({
        location: found.formatted_address,
        lat: found.geometry.location.lat(),
        lng: found.geometry.location.lng(),
        type: found.types[0],
      });
    }

    const { location, lat, lng, type, entryDate, exitDate, capacity } = this;
    const params = { location, lat, lng, type, entryDate, exitDate, capacity };
    this.router.navigate(['/', CAMPINGS_ROUTES.CAMPINGS.url], {
      queryParams: Object.fromEntries(Object.entries(params).filter(([, value]) => value)),
    });
  }

  private async resolveLocation() {
    const found = await this.geocode({ location: { lat: +this.lat, lng: +this.lng } }, this.type);
    if (found) {
      this.location = found.formatted_address;
      this.locationResolved.emit(this.location);
    }
  }

  private async geocode(
    request: google.maps.GeocoderRequest,
    type = '',
  ): Promise<google.maps.GeocoderResult | undefined> {
    try {
      const { results } = await new google.maps.Geocoder().geocode(request);
      return results.find((result) => !type || result.types.includes(type));
    } catch {
      return undefined; // sin resultados, o Google Maps no está disponible
    }
  }
}
