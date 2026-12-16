import { Component, ElementRef, Input, OnInit, inject, ChangeDetectionStrategy, viewChild } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { ButtonComponent } from '@shared/components/button/button.component';
import { SkeletonComponent } from '@shared/components/skeleton/skeleton.component';
import { TruncatePipe } from '@app/shared/pipes/truncate.pipe';
import { CampingViewGalleyComponent } from './components/camping-view-gallery/camping-view-gallery.component';
import { CampingViewLocationComponent } from './components/camping-view-location/camping-view-location.component';
import { CampingViewReviewsComponent } from './components/camping-view-reviews/camping-view-review.component';
import { CampingViewBookingComponent } from './components/camping-view-booking/camping-view-booking.component';
import { hoursOf } from '@app/core/camping-facts';

@Component({
    selector: 'app-camping-view',
    templateUrl: './camping-view.component.html',
    styleUrl: './camping-view.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SkeletonComponent, ButtonComponent, MatIcon, CampingViewGalleyComponent, CampingViewLocationComponent, CampingViewReviewsComponent, CampingViewBookingComponent, TranslatePipe, TruncatePipe]
})
export class CampingViewComponent implements OnInit {
  @Input() id = '';
  @Input() entryDate = '';
  @Input() exitDate = '';

  protected readonly hoursOf = hoursOf;
  protected readonly MAX_TEXT = 350;
  protected readonly sections = ['amenities', 'rules', 'nearestLocations'];
  protected expanded: Record<string, boolean> = {};
  protected camping: any = null;
  protected loading = true;

  private readonly booking = viewChild('booking', { read: ElementRef });
  private campingService = inject(CampingService);

  ngOnInit() {
    this.load();
  }

  async load() {
    this.loading = true;
    try {
      this.camping = await this.campingService.getCamping(this.id);
    } catch {
      this.camping = null;
    }
    this.loading = false;
  }

  scrollToBooking() {
    this.booking()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
