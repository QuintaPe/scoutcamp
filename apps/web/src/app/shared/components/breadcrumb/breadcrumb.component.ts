import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { TrailService } from '@app/core/services/trail.service';

/** Camino recorrido hasta la página actual; en las secciones no sale nada. */
@Component({
  selector: 'app-breadcrumb',
  template: `
    @if (trail.isStep() && trail.steps().length > 1) {
      <nav [attr.aria-label]="'common.breadcrumb' | translate">
        <ol>
          @for (step of trail.steps(); track $index; let last = $last) {
            <li>
              @if (last) {
                <span aria-current="page">{{ step.name || (step.key | translate) }}</span>
              } @else {
                <a [routerLink]="router.parseUrl(step.url)">{{ step.name || (step.key | translate) }}</a>
                <mat-icon aria-hidden="true">chevron_right</mat-icon>
              }
            </li>
          }
        </ol>
      </nav>
    }
  `,
  styleUrl: './breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, MatIconModule, TranslatePipe],
})
export class BreadcrumbComponent {
  protected readonly trail = inject(TrailService);
  protected readonly router = inject(Router);
}
