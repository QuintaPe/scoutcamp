import {
  Component,
  inject,
  TemplateRef,
  Input,
  OnChanges,
  ChangeDetectionStrategy,
  viewChild
} from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { MatDialog } from '@angular/material/dialog';
import environment from 'src/environments/environment';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { ImageViewerComponent } from '../../../../../shared/components/image-viewer/image-viewer.component';

@Component({
    selector: 'app-camping-view-gallery',
    templateUrl: './camping-view-gallery.component.html',
    styleUrl: './camping-view-gallery.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ButtonComponent, ImageViewerComponent, TranslatePipe]
})
export class CampingViewGalleyComponent implements OnChanges {
  @Input() images!: any[];

  private translate = inject(TranslateService);
  protected dialog = inject(MatDialog);

  readonly galleryTemplate = viewChild<TemplateRef<any>>('galleryTemplate');

  protected photos: string[] = [];
  protected preview: string[] = [];

  ngOnChanges(): void {
    this.setPhotos(this.images.map((image) => environment.api.FILES_BASE_URL + image._id));
  }

  /** Una foto que no carga se quita de la galería. */
  removePhoto(photo: string) {
    this.setPhotos(this.photos.filter((item) => item !== photo));
  }

  private setPhotos(photos: string[]) {
    this.photos = photos;
    // Con cuatro fotos la rejilla dejaría un hueco: se enseñan tres.
    this.preview = this.photos.slice(0, this.photos.length >= 5 ? 5 : 3);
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
