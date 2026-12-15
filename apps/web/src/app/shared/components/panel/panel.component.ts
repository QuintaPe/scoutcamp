import { Component, Input, ChangeDetectionStrategy, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule]
})
export class PanelComponent {
  router = inject(Router);

  @Input() title: string = '';
  @Input() breadcrumb: any = null;
  @Input() class: string = '';
  @Input() fullHeight: boolean = false;

}
