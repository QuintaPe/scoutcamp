import {
  Component,
  Input,
  OnInit,
  inject,
  ViewEncapsulation,
  ChangeDetectionStrategy
} from '@angular/core';
import { CampingService } from '@app/camping/services/camping.service';
import { Camping } from '@models/camping';
import environment from 'src/environments/environment';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { MatIcon } from '@angular/material/icon';
import { CampingViewGalleyComponent } from './components/camping-view-gallery/camping-view-gallery.component';
import { CampingViewLocationComponent } from './components/camping-view-location/camping-view-location.component';
import { NgClass } from '@angular/common';
import { CampingViewReviewsComponent } from './components/camping-view-reviews/camping-view-review.component';
import { CampingViewBookingComponent } from './components/camping-view-booking/camping-view-booking.component';
import { TranslatePipe } from '@ngx-translate/core';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
    selector: 'app-camping-view',
    templateUrl: './camping-view.component.html',
    styleUrls: ['./camping-view.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, LoaderComponent, ButtonComponent, MatIcon, CampingViewGalleyComponent, CampingViewLocationComponent, NgClass, CampingViewReviewsComponent, CampingViewBookingComponent, TranslatePipe, TruncatePipe]
})
export class CampingViewComponent implements OnInit {
  @Input() id: string = ''
  @Input() entryDate: Date;
  @Input() exitDate: Date;

  camping: Camping | null = null;
  loading: boolean = true;

  private campingService = inject(CampingService);

  async ngOnInit(): Promise<void> {
    this.camping = await this.campingService.getCamping(this.id);
    this.loading = false;
  }

  getImageUrl = (image: any) => {
    return image ? environment.api.FILES_BASE_URL + image._id : null;
  };

  scrollTo(elem: string): void {
    const campingViewBookingElement = document.querySelector('.camping-' + elem);
    campingViewBookingElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
    });
  }

  public expanded: string;
  toggleCard(card: string): void {
    this.expanded = this.expanded !== card ? card : null;
  }
}
