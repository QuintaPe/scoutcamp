import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, RouterLink, TranslatePipe]
})
export class PanelComponent {
  @Input() title: string = '';
  @Input() breadcrumb: any = null;
  @Input() class: string = '';
  /** Sin caja blanca: para páginas de tarjetas. */
  @Input() plain = false;
  @Input() fullHeight: boolean = false;

}
