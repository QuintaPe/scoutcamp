import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import environment from 'src/environments/environment';

/** Celda principal de una tabla: foto (o avatar), nombre y detalle. */
@Component({
    selector: 'app-media-cell',
    template: `
      @if (avatar) {
        <app-avatar [title]="title" [size]="44" [src]="image" />
      } @else {
        <div class="photo">
          @if (image && failedImage !== image) {
            <img [src]="FILES_BASE_URL + image" alt="" loading="lazy" (error)="failedImage = image" />
          } @else {
            <mat-icon aria-hidden="true">forest</mat-icon>
          }
        </div>
      }
      <div class="text">
        <strong>{{ title }}</strong>
        @if (subtitle) {
          <span>{{ subtitle }}</span>
        }
      </div>
    `,
    styleUrl: './media-cell.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AvatarComponent, MatIconModule]
})
export class MediaCellComponent {
  @Input() image = '';
  @Input() title = '';
  @Input() subtitle = '';
  @Input() avatar = false;

  protected failedImage = '';
  protected readonly FILES_BASE_URL = environment.api.FILES_BASE_URL;
}
