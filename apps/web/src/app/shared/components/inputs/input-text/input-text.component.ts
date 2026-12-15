import { Component, Input, OnChanges, SimpleChanges, HostListener, ChangeDetectionStrategy, output } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { SkeletonComponent } from '../../skeleton/skeleton.component';
import { nextInputId } from '../input-id';


@Component({
    selector: 'app-input-text',
    templateUrl: './input-text.component.html',
    styleUrl: '../inputs.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SkeletonComponent, MatIconModule, ReactiveFormsModule, FormsModule, TranslatePipe]
})

export class InputTextComponent implements OnChanges {
  @Input() type:string = 'text';
  @Input() autocomplete = 'off';
  @Input() class:string = '';
  @Input() icon:string = '';
  @Input() preText:string = '';
  @Input() placeholder:string = '';
  @Input() isRequired:boolean = false;
  @Input() isDisabled:boolean = false;
  @Input() value: any = '';
  @Input() name: string = '';
  @Input() error: string = '';
  @Input() control: any = null;
  @Input() loading: boolean = false;
  protected showPassword = false;
  readonly valueChange = output<any>();
  protected readonly inputId = nextInputId();


  onInputWheel() {
    this.value = this.value;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.type === "date" && changes['value'] && this.value) {
      this.value = this.value.split('T')[0];
    }
  }

  emitEvent() {
    this.valueChange.emit(this.value || '');
  }

  preventNonNumericalInput(event: KeyboardEvent) {
    // Las teclas con nombre (Enter…) tienen más de un carácter y deben pasar.
    if (this.type === 'number' && event.key.length === 1 && !/[-+,\d]/.test(event.key)) {
      event.preventDefault();
    }
  }
}
