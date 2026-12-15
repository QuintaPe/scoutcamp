import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LANGS, pickLang } from '@utils/language';

@Component({
    selector: 'app-language-selector',
    templateUrl: './language-selector.component.html',
    styleUrl: './language-selector.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIconModule, MatMenuModule, TranslatePipe]
})
export class LanguageSelectorComponent {
  protected readonly translate = inject(TranslateService);
  protected readonly langs = LANGS;
  // Cada idioma con su propio nombre, para encontrarlo sin entender el actual.
  protected readonly names: Record<string, string> = {
    es: 'Español',
    en: 'English',
    fr: 'Français',
    de: 'Deutsch',
  };

  get lang(): string {
    return pickLang(this.translate.getCurrentLang());
  }
}
