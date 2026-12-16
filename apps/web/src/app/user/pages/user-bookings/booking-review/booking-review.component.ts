import { ChangeDetectionStrategy, Component, Input, OnInit, inject, output } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CampingService } from '@app/camping/services/camping.service';
import { ErrorService } from '@app/core/services/errors.service';
import { AvatarComponent } from '@shared/components/Avatar/avatar.component';
import { ButtonComponent } from '@shared/components/button/button.component';
import { InputStarsComponent } from '@shared/components/inputs/input-stars/input-stars.component';
import { InputTextAreaComponent } from '@shared/components/inputs/input-text-area/input-text-area.component';
import { formatDay } from '@utils/functions';

/** Valoración de una estancia: para escribirla o, si ya se envió, para leerla. */
@Component({
    selector: 'app-booking-review',
    templateUrl: './booking-review.component.html',
    styleUrl: './booking-review.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AvatarComponent, ButtonComponent, InputStarsComponent, InputTextAreaComponent, TranslatePipe]
})
export class BookingReviewComponent implements OnInit {
  @Input({ required: true }) booking: any;
  readonly sent = output<void>();

  /** 0 mientras no se elige: no se manda una nota que nadie ha puesto. */
  protected rating = 0;
  protected text = '';
  protected sending = false;

  private campingService = inject(CampingService);
  private errorService = inject(ErrorService);
  private translate = inject(TranslateService);

  ngOnInit() {
    this.rating = this.review?.rating ?? 0;
  }

  get review(): any {
    return this.booking.relation?.review;
  }

  get dates(): string {
    const lang = this.translate.getCurrentLang() ?? 'es';
    return `${formatDay(this.booking.entryDate, lang)} – ${formatDay(this.booking.exitDate, lang)}`;
  }

  async send() {
    if (!this.rating || this.sending) {
      return;
    }
    this.sending = true;
    try {
      await this.campingService.createCampingRelation(this.booking.camping._id, {
        review: { rating: this.rating, review: this.text.trim() },
      });
      this.sent.emit();
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.sending = false;
  }
}
