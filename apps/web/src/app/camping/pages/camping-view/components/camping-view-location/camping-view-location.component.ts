import { Input, Component, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MapInfoWindow, MapMarker, GoogleMap } from '@angular/google-maps';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-camping-view-location',
    templateUrl: './camping-view-location.component.html',
    styleUrl: './camping-view-location.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [GoogleMap, MapMarker, MapInfoWindow, TranslatePipe]
})
export class CampingViewLocationComponent {
  @Input() name?: string = '';
  @Input() location!: any;

  readonly infoWindow = viewChild(MapInfoWindow);
  markerOptions: google.maps.MarkerOptions = { draggable: false };
  markerPosition!: google.maps.LatLngLiteral;
  options!: google.maps.MapOptions;

  protected street: string;
  protected city: string;

  protected readonly mapsAvailable = typeof google !== 'undefined';

  ngOnInit(): void {
    const { street, streetNumber, city, community, coords, country, locality, postalCode } = this.location;
    const coord = {
      lat: coords?.coordinates[1] || 0,
      lng: coords?.coordinates[0] || 0,
    };
    this.options = { center: coord, zoom: 16 };
    this.markerPosition = coord;

    this.street = `${street} ${streetNumber}, ${locality} (${postalCode})`;
    this.city = `${city}, ${community}, ${country}`
  }

  openInfoWindow(marker: MapMarker) {
    this.infoWindow().open(marker);
  }
}
