import {
  Component,
  ViewChild,
  inject,
  TemplateRef,
  Input,
  ChangeDetectionStrategy
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { MatDialog } from '@angular/material/dialog';
import environment from 'src/environments/environment';

@Component({
    selector: 'app-camping-view-gallery',
    templateUrl: './camping-view-gallery.component.html',
    styleUrls: ['./camping-view-gallery.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CampingViewGalleyComponent {
  @Input() images!: any[];

  private translate = inject(TranslateService);
  protected dialog = inject(MatDialog);

  @ViewChild('galleryTemplate') galleryTemplate!: TemplateRef<any>;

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
        template: this.galleryTemplate
      },
      width: '80vw',
    });
  }
}
