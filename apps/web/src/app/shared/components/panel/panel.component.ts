import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, SkeletonComponent, RouterLink, TranslatePipe]
})
export class PanelComponent {
  @Input() title: string = '';
  @Input() breadcrumb: any = null;
}
