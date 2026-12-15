import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-loader',
    templateUrl: './loader.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true
})
export class LoaderComponent {
  @Input() mode: String = 'container';
  
  constructor() { }

}
