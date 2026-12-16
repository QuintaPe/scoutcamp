import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BreadcrumbComponent } from '../breadcrumb/breadcrumb.component';
import { SkeletonComponent } from '../skeleton/skeleton.component';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BreadcrumbComponent, SkeletonComponent]
})
export class PanelComponent {
  /** Vacío, sin cabecera; null, cabecera a la espera del título. */
  @Input() title: string | null = '';
}
