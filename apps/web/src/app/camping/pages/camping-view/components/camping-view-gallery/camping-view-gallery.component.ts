import {
  Component,
  inject,
  TemplateRef,
  Input,
  ChangeDetectionStrategy,
  viewChild
} from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { MatDialog } from '@angular/material/dialog';
import environment from 'src/environments/environment';
import { NgOptimizedImage } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { ImageViewerComponent } from '../../../../../shared/components/image-viewer/image-viewer.component';

@Component({
    selector: 'app-camping-view-gallery',
    templateUrl: './camping-view-gallery.component.html',
    styleUrls: ['./camping-view-gallery.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgOptimizedImage, ButtonComponent, ImageViewerComponent, TranslatePipe]
})
export class CampingViewGalleyComponent {
  @Input() images!: any[];

  private translate = inject(TranslateService);
  protected dialog = inject(MatDialog);

  readonly galleryTemplate = viewChild<TemplateRef<any>>('galleryTemplate');

  get firstImages (): string[] {
    return this.images.slice(0, 6).map(image => environment.api.FILES_BASE_URL + image._id)
  }

  get campingImages (): string[] {
    return this.images.map(image => environment.api.FILES_BASE_URL + image._id)
  }

  openGalleryPopup() {
    this.dialog.open(PopupComponent, {
      data: {
        headerText: this.translate.instant('campsite.gallery'),
        template: this.galleryTemplate()
      },
      width: '80vw',
    });
  }
}
