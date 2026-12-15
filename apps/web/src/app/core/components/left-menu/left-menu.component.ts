import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@app/auth/services/auth.service';
import { NAV_ITEMS } from '@app/core/navigation';
import { TranslatePipe } from '@ngx-translate/core';

const STORAGE_KEY = 'menuCollapsed';

/** Zona de un rol: menú lateral en escritorio y barra inferior en el móvil. */
@Component({
    selector: 'app-left-menu',
    templateUrl: './left-menu.component.html',
    styleUrl: './left-menu.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, RouterLinkActive, RouterOutlet, TranslatePipe]
})
export class LeftMenuComponent {
  private authService = inject(AuthService);

  // Se guarda al entrar: al cerrar sesión el usuario desaparece antes que el menú.
  protected readonly role = this.authService.user?.role ?? 'user';
  protected readonly items = NAV_ITEMS[this.role] ?? [];
  protected collapsed = localStorage.getItem(STORAGE_KEY) === 'true';

  toggleMenu() {
    this.collapsed = !this.collapsed;
    localStorage.setItem(STORAGE_KEY, String(this.collapsed));
  }
}
