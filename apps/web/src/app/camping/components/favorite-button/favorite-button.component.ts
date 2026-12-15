import { Component, ChangeDetectionStrategy, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { CampingService } from '@app/camping/services/camping.service';
import { AUTH_ROUTES } from '@app/core/routes';
import { ErrorService } from '@app/core/services/errors.service';

/** Corazón para guardar un campamento. Sin sesión, lleva al acceso. */
@Component({
    selector: 'app-favorite-button',
    template: `
      <button
        type="button"
        [class.liked]="relation?.favorite"
        [disabled]="loading"
        [attr.aria-pressed]="!!relation?.favorite"
        [attr.aria-label]="(relation?.favorite ? 'campsite.removeFavorite' : 'campsite.addFavorite') | translate"
        (click)="toggle($event)"
        >
        <mat-icon aria-hidden="true">{{ relation?.favorite ? 'favorite' : 'favorite_border' }}</mat-icon>
      </button>
    `,
    styleUrl: './favorite-button.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, TranslatePipe]
})
export class FavoriteButtonComponent {
  @Input({ required: true }) camping = '';
  @Input() relation: any = null;
  protected loading = false;

  private authService = inject(AuthService);
  private campingService = inject(CampingService);
  private errorService = inject(ErrorService);
  private router = inject(Router);

  async toggle(event: Event) {
    event.stopPropagation();
    if (!this.authService.user) {
      this.router.navigate(['/', ...AUTH_ROUTES.LOGIN.url.split('/')], { queryParams: { redirectTo: this.router.url } });
      return;
    }
    this.loading = true;
    try {
      this.relation = await this.campingService.createCampingRelation(this.camping, {
        favorite: !this.relation?.favorite,
      });
    } catch (error: any) {
      this.errorService.setError(error);
    }
    this.loading = false;
  }
}
