import { Component, Input, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { UpperCasePipe } from '@angular/common';
import { CdkPortal } from '@angular/cdk/portal';
import environment from 'src/environments/environment';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { TruncatePipe } from '@app/shared/pipes/truncate.pipe';

@Component({
    selector: 'app-avatar',
    templateUrl: './avatar.component.html',
    styleUrl: './avatar.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
    MatIconModule,
    SkeletonComponent,
    UpperCasePipe,
    TruncatePipe
]
})
export class AvatarComponent {
  @Input() class: string = '';
  @Input() src: string = '';
  @Input() title: string = '';
  @Input() size: number = 30;
  @Input() loading: boolean = false;
  FILES_BASE_URL = environment.api.FILES_BASE_URL;

  /** Foto que no se pudo cargar: se enseña la inicial. */
  protected failedSrc = '';

  get showImage(): boolean {
    return !!this.src && this.src !== this.failedSrc;
  }

  public readonly contentTemplate = viewChild(CdkPortal);
}
