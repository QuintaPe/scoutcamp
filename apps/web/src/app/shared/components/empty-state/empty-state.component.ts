import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

/** Icono de cada caso; sus textos están en las traducciones, en `empty`. */
const ICONS = {
  generic: 'inbox',
  bookings: 'event',
  campingBookings: 'event',
  favorites: 'favorite',
  conversations: 'forum',
  adminConversations: 'forum',
  campingConversations: 'forum',
  campings: 'forest',
  lodgings: 'holiday_village',
  search: 'search',
  results: 'search',
};

export type EmptyKind = keyof typeof ICONS;

/** Aviso de que no hay nada que enseñar, con el siguiente paso como contenido. */
@Component({
  selector: 'app-empty-state',
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, TranslatePipe],
})
export class EmptyStateComponent {
  readonly kind = input<EmptyKind>('generic');
  protected readonly icons = ICONS;
}
