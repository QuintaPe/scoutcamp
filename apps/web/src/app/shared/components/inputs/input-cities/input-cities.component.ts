import { AfterViewInit, Component, ElementRef, Input, ChangeDetectionStrategy, output, viewChild } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SkeletonComponent } from '../../skeleton/skeleton.component';
import { nextInputId } from '../input-id';


@Component({
    selector: 'app-input-cities',
    templateUrl: './input-cities.component.html',
    styleUrl: '../inputs.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
    SkeletonComponent,
    MatIconModule,
    ReactiveFormsModule,
    FormsModule
]
})
export class InputCitiesComponent implements AfterViewInit {
  @Input() class: string = '';
  @Input() icon: string = '';
  @Input() preText: string = '';
  @Input() placeholder: string = '';
  @Input() isRequired: boolean = false;
  @Input() isDisabled: boolean = false;
  @Input() value: any = '';
  @Input() name: string = '';
  @Input() error: string = '';
  @Input() loading: boolean = false;
  readonly valueChange = output<any>();
  protected readonly inputId = nextInputId();
  readonly cityChange = output<any>();

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');

  ngAfterViewInit(): void {
    // Sin Google Maps (bloqueado o sin conexión) el campo sigue valiendo como texto.
    if (typeof google === 'undefined') {
      return;
    }
    const autocomplete = new google.maps.places.Autocomplete(this.field().nativeElement);
    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place?.geometry?.location) {
        return;
      }
      this.cityChange.emit({
        location: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
        type: place.types?.[0],
      });
    })
  }

  emitEvent() {
    this.valueChange.emit(this.value || '');
    this.cityChange.emit({
      location: this.value || '',
      lat: null,
      lng: null,
      type: null,
    });
  }


}
