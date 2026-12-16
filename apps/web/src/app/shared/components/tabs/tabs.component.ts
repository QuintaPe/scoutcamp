import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';

export interface Tab {
  id: string;
  icon: string;
  /** Clave de traducción. */
  name: string;
  /** Cosas por atender. */
  count?: number;
}

/** Pestañas de una vista. La elegida va en la dirección (?tab=), para volver a ella. */
@Component({
    selector: 'app-tabs',
    templateUrl: './tabs.component.html',
    styleUrl: './tabs.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLink, MatIconModule, TranslatePipe]
})
export class TabsComponent {
  @Input() tabs: Tab[] = [];
  @Input() active = '';
  /** Qué son las pestañas, para lectores de pantalla. */
  @Input() label = '';
}
