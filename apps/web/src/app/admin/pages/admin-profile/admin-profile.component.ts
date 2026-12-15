import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '@app/auth/services/auth.service';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { ProfileComponent } from '../../../shared/components/Profile/profile.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-admin-profile',
    templateUrl: './admin-profile.component.html',
    styleUrls: ['./admin-profile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, ProfileComponent, TranslatePipe]
})

export class AdminProfileComponent {
  public authService = inject(AuthService);
}
