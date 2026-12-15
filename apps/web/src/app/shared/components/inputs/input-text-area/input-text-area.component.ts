import { Component, Input, OnInit, ChangeDetectionStrategy, output } from '@angular/core';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SkeletonComponent } from '../../skeleton/skeleton.component';
import { nextInputId } from '../input-id';

@Component({
    selector: 'app-input-text-area',
    templateUrl: './input-text-area.component.html',
    styleUrl: './input-text-area.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SkeletonComponent, MatIconModule, ReactiveFormsModule, FormsModule]
})

export class InputTextAreaComponent {
  @Input() minHeight:number = 150;
  @Input() class:string = '';
  @Input() icon:string = '';
  @Input() preText:string = '';
  @Input() placeholder:string = '';
  @Input() isRequired:boolean = false;
  @Input() isDisabled:boolean = false;
  @Input() value: string = '';
  @Input() control: any = null;
  @Input() name: string = '';
  @Input() error: string = '';
  @Input() loading:boolean = false;
  readonly valueChange = output<string>();
  protected readonly inputId = nextInputId();



  emitEvent() {
    this.valueChange.emit(this.value || '');
  }
}
