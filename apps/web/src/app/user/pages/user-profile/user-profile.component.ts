import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '@app/auth/services/auth.service';
import { PanelComponent } from '../../../shared/components/panel/panel.component';
import { ProfileComponent } from '../../../shared/components/Profile/profile.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrls: ['./user-profile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, ProfileComponent, TranslatePipe]
})

export class UserProfileComponent {
  public authService = inject(AuthService);
}
