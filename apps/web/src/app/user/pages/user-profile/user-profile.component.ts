import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '@app/auth/services/auth.service';

@Component({
    selector: 'app-user-profile',
    templateUrl: './user-profile.component.html',
    styleUrls: ['./user-profile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})

export class UserProfileComponent {
  public authService = inject(AuthService);
}
