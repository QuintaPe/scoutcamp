import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '@app/auth/services/auth.service';
import { CampingCardComponent } from '@app/camping/components/camping-card/camping-card.component';
import { CampingService } from '@app/camping/services/camping.service';
import { AUTH_ROUTES } from '@app/core/routes';
import { ButtonComponent } from '@app/shared/components/button/button.component';
import { CampingSearcherComponent } from '@app/shared/components/camping-searcher/camping-searcher.component';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss',
    imports: [RouterLink, ButtonComponent, CampingCardComponent, CampingSearcherComponent, TranslatePipe],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class HomeComponent implements OnInit {
  protected authService = inject(AuthService);
  private campingService = inject(CampingService);
  private router = inject(Router);

  protected campings: any[] = [];
  protected loading = true;

  async ngOnInit() {
    try {
      this.campings = (await this.campingService.getAvailableCampings({ page: 0, size: 3 })).items;
    } catch {
      // Sin destacados, la portada sigue sirviendo para buscar.
    }
    this.loading = false;
  }

  signupManager() {
    this.router.navigateByUrl(AUTH_ROUTES.SIGNUP_MANAGER.url);
  }
}
