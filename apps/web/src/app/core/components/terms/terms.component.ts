import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { PanelComponent } from '@app/shared/components/panel/panel.component';

/** Última vez que cambió el texto; hay que ponerla al día al tocarlo. */
const UPDATED = new Date(2026, 11, 16);

/** Condiciones de uso. Los textos están en las traducciones, en `terms`, en este mismo orden. */
@Component({
    selector: 'app-terms',
    templateUrl: './terms.component.html',
    styleUrl: './terms.component.scss',
    imports: [MatIconModule, PanelComponent, TranslatePipe],
    changeDetection: ChangeDetectionStrategy.Eager
})
export class TermsComponent {
  protected readonly summary = [
    { id: 'booking', icon: 'event_available' },
    { id: 'payment', icon: 'payments' },
    { id: 'cancel', icon: 'event_busy' },
    { id: 'data', icon: 'lock_outline' },
  ];
  protected readonly sections = [
    'service', 'account', 'booking', 'payment', 'cancel', 'campsites', 'conduct', 'content', 'data', 'liability', 'changes',
  ];
  private translate = inject(TranslateService);

  get updated(): string {
    return new Intl.DateTimeFormat(this.translate.getCurrentLang() ?? 'es', { dateStyle: 'long' }).format(UPDATED);
  }

  goTo(section: HTMLElement) {
    section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    section.focus({ preventScroll: true });
  }
}
