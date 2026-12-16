import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { AvatarComponent } from '../../../../../../../shared/components/Avatar/avatar.component';
import { InputStarsComponent } from '../../../../../../../shared/components/inputs/input-stars/input-stars.component';
import { SkeletonComponent } from '../../../../../../../shared/components/skeleton/skeleton.component';

@Component({
    selector: 'app-review-row',
    templateUrl: './review-row.component.html',
    styleUrl: './review-row.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AvatarComponent, InputStarsComponent, SkeletonComponent]
})

export class ReviewRowComponent {
  @Input() reviews!: any;
  @Input() loading!: boolean;
  @Input() loadingItems!: number;
  /** Recorta los textos largos a tres líneas. */
  @Input() clamp = false;

  get reviewsArray () {
    const aux = [...this.reviews];
    if (this.loading) {
      aux.push(...Array.from({ length: this.loadingItems }).map(() => ({ loading: true })));
    }
    return aux;
  }
}
