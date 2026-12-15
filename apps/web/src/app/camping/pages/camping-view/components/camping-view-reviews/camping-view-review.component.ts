import {
  Component,
  inject,
  TemplateRef,
  Input,
  OnInit,
  ChangeDetectionStrategy,
  viewChild
} from '@angular/core';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { PopupComponent } from '@app/shared/components/popup/popup.component';
import { MatDialog } from '@angular/material/dialog';
import { ErrorService } from '@app/core/services/errors.service';
import { CampingService } from '@app/camping/services/camping.service';
import { ReviewRowComponent } from './component/review-row/review-row.component';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';

@Component({
    selector: 'app-camping-view-review',
    templateUrl: './camping-view-review.component.html',
    styleUrl: './camping-view-review.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReviewRowComponent, ButtonComponent, TranslatePipe]
})
export class CampingViewReviewsComponent implements OnInit {
  @Input() camping: string = '';

  private translate = inject(TranslateService);
  protected dialog = inject(MatDialog);
  protected campingService = inject(CampingService);
  private errorService = inject(ErrorService);

  private readonly PAGE_SIZE = 10;
  private page = 0;

  protected loading = true;
  protected reviews: { items: any[]; total: number } = { items: [], total: 0 };
  protected loadingPopup = false;
  protected reviewsPopup: any[] = [];
  readonly reviewsTemplate = viewChild<TemplateRef<any>>('reviewsTemplate');

  async ngOnInit() {
    try {
      this.reviews = await this.campingService.getCampingReviews(this.camping, { size: 2 });
    } catch {
      // Sin valoraciones la ficha sigue siendo útil.
    }
    this.loading = false;
  }

  protected async fetchReviews() {
    this.loadingPopup = true;
    try {
      const { items } = await this.campingService.getCampingReviews(this.camping, {
        size: this.PAGE_SIZE,
        page: this.page,
      });
      this.reviewsPopup = [...this.reviewsPopup, ...items];
      this.page += 1;
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.loadingPopup = false;
  }

  openReviewsPopup() {
    this.page = 0;
    this.reviewsPopup = [];
    this.dialog.open(PopupComponent, {
      data: {
        headerText: this.translate.instant('campsite.reviews'),
        template: this.reviewsTemplate(),
      },
      width: '80vw',
    });
    this.fetchReviews();
  }
}
